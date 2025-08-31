import { Editor, Element as SlateElement, Transforms } from "slate";

// Check if mark is active
export const isMarkActive = (editor, format) => {
  const marks = Editor.marks(editor);
  return marks ? marks[format] === true : false;
};

// Check if block is active
export const isBlockActive = (editor, format) => {
  const [match] = Editor.nodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) && SlateElement.isElement(n) && n.type === format,
  });
  return !!match;
};

// Check if alignment is active
export const isAlignActive = (editor, align) => {
  const [match] = Editor.nodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) && SlateElement.isElement(n) && n.align === align,
  });
  return !!match;
};

// Toggle mark
export const toggleMark = (editor, format) => {
  const isActive = isMarkActive(editor, format);
  if (isActive) {
    Editor.removeMark(editor, format);
  } else {
    Editor.addMark(editor, format, true);
  }
};

// Toggle block
export const toggleBlock = (editor, format) => {
  const isActive = isBlockActive(editor, format);
  const isList = ["numbered-list", "bulleted-list"].includes(format);

  Transforms.unwrapNodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      ["numbered-list", "bulleted-list"].includes(n.type),
    split: true,
  });

  const newProperties = {
    type: isActive ? "paragraph" : isList ? "list-item" : format,
  };

  Transforms.setNodes(editor, newProperties);

  if (!isActive && isList) {
    const block = { type: format, children: [] };
    Transforms.wrapNodes(editor, block);
  }
};

// Toggle alignment
export const toggleAlign = (editor, align) => {
  const isActive = isAlignActive(editor, align);

  Transforms.setNodes(editor, {
    align: isActive ? null : align,
  });
};

// Handle keyboard shortcuts
export const handleHotkeys = (event, editor) => {
  if (!event.ctrlKey && !event.metaKey) {
    return;
  }

  switch (event.key) {
    case "b": {
      event.preventDefault();
      toggleMark(editor, "bold");
      break;
    }
    case "i": {
      event.preventDefault();
      toggleMark(editor, "italic");
      break;
    }
    case "u": {
      event.preventDefault();
      toggleMark(editor, "underline");
      break;
    }
    case "`": {
      event.preventDefault();
      toggleMark(editor, "code");
      break;
    }
  }
};
