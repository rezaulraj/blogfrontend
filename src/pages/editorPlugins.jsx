import { Transforms, Editor, Element as SlateElement } from "slate";

// withImages plugin (enhanced with caption support)
export const withImages = (editor, setUploading, setError) => {
  const { insertData, isVoid } = editor;

  editor.isVoid = (element) => {
    return element.type === "image" ? true : isVoid(element);
  };

  editor.insertData = async (data) => {
    const files = data.files;

    if (files && files.length > 0) {
      for (const file of files) {
        if (file.type.match("image.*")) {
          if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5MB");
            return;
          }

          setUploading(true);
          try {
            const formData = new FormData();
            formData.append("image", file);
            const response = await postAPI.uploadImage(formData);
            Transforms.insertNodes(editor, {
              type: "image",
              url: response.data.image.url,
              caption: "",
              children: [{ text: "" }],
            });
            setUploading(false);
          } catch (err) {
            setError(err.response?.data?.message || "Image upload failed");
            setUploading(false);
          }
        }
      }
    } else {
      insertData(data);
    }
  };

  return editor;
};

// withTables plugin
export const withTables = (editor) => {
  const { deleteBackward, deleteForward, insertBreak } = editor;

  editor.deleteBackward = (unit) => {
    const { selection } = editor;
    if (selection && Range.isCollapsed(selection)) {
      const [cell] = Editor.nodes(editor, {
        match: (n) =>
          !Editor.isEditor(n) &&
          SlateElement.isElement(n) &&
          n.type === "table-cell",
      });

      if (cell) {
        const [, cellPath] = cell;
        const start = Editor.start(editor, cellPath);

        if (Point.equals(selection.anchor, start)) {
          return;
        }
      }
    }

    deleteBackward(unit);
  };

  editor.deleteForward = (unit) => {
    const { selection } = editor;
    if (selection && Range.isCollapsed(selection)) {
      const [cell] = Editor.nodes(editor, {
        match: (n) =>
          !Editor.isEditor(n) &&
          SlateElement.isElement(n) &&
          n.type === "table-cell",
      });

      if (cell) {
        const [, cellPath] = cell;
        const end = Editor.end(editor, cellPath);

        if (Point.equals(selection.anchor, end)) {
          return;
        }
      }
    }

    deleteForward(unit);
  };

  editor.insertBreak = () => {
    const { selection } = editor;
    if (selection) {
      const [table] = Editor.nodes(editor, {
        match: (n) =>
          !Editor.isEditor(n) &&
          SlateElement.isElement(n) &&
          n.type === "table",
      });

      if (table) {
        return;
      }
    }

    insertBreak();
  };

  return editor;
};

// Table utilities
export const insertTable = (editor, rows = 2, cols = 2) => {
  if (!editor.selection) return;

  const table = {
    type: "table",
    children: [],
  };

  for (let r = 0; r < rows; r++) {
    const row = {
      type: "table-row",
      children: [],
    };

    for (let c = 0; c < cols; c++) {
      row.children.push({
        type: "table-cell",
        children: [{ text: "" }],
      });
    }

    table.children.push(row);
  }

  Transforms.insertNodes(editor, table);
};

// withLayout plugin for text alignment
export const withLayout = (editor) => {
  const { normalizeNode } = editor;

  editor.normalizeNode = ([node, path]) => {
    if (Element.isElement(node) && node.type !== "paragraph") {
      return normalizeNode([node, path]);
    }

    // Ensure alignment is only applied to block elements
    if (Element.isElement(node) && node.align) {
      const validAligns = ["left", "center", "right", "justify"];
      if (!validAligns.includes(node.align)) {
        Transforms.unsetNodes(editor, "align", { at: path });
      }
    }

    normalizeNode([node, path]);
  };

  return editor;
};
