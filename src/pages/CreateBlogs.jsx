import React, { useState, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  createEditor,
  Transforms,
  Editor,
  Range,
  Element as SlateElement,
} from "slate";
import { Slate, Editable, withReact } from "slate-react";
import { withHistory } from "slate-history";
import { postAPI } from "../api/api";
import {
  FaAlignCenter,
  FaAlignLeft,
  FaAlignRight,
  FaAngleLeft,
  FaBold,
  FaCode,
  FaItalic,
  FaStrikethrough,
  FaTable,
  FaUnderline,
  FaUnlink,
} from "react-icons/fa";
import { LuHeading1, LuHeading2 } from "react-icons/lu";
import { BsBlockquoteRight } from "react-icons/bs";
import { MdFormatListBulleted, MdFormatListNumbered } from "react-icons/md";

// Toolbar component
const Toolbar = ({ editor }) => {
  const isMarkActive = (editor, format) => {
    const marks = Editor.marks(editor);
    return marks ? marks[format] === true : false;
  };

  const isBlockActive = (editor, format) => {
    const [match] = Editor.nodes(editor, {
      match: (n) => SlateElement.isElement(n) && n.type === format,
    });
    return !!match;
  };

  const isAlignActive = (editor, format) => {
    const [match] = Editor.nodes(editor, {
      match: (n) => SlateElement.isElement(n) && n.align === format,
    });
    return !!match;
  };

  const isLinkActive = (editor) => {
    const [link] = Editor.nodes(editor, {
      match: (n) => SlateElement.isElement(n) && n.type === "link",
    });
    return !!link;
  };

  const toggleMark = (format) => {
    const isActive = isMarkActive(editor, format);
    if (isActive) {
      Editor.removeMark(editor, format);
    } else {
      Editor.addMark(editor, format, true);
    }
  };

  const toggleBlock = (format) => {
    const isActive = isBlockActive(editor, format);
    const isList = ["bulleted-list", "numbered-list"].includes(format);

    Transforms.unwrapNodes(editor, {
      match: (n) =>
        SlateElement.isElement(n) &&
        ["bulleted-list", "numbered-list"].includes(n.type),
      split: true,
    });

    const newProperties = {
      type: isActive ? "paragraph" : isList ? "list-item" : format,
    };

    Transforms.setNodes(editor, newProperties);

    if (!isActive && isList) {
      Transforms.wrapNodes(editor, { type: format, children: [] });
    }
  };

  const toggleAlign = (format) => {
    const isActive = isAlignActive(editor, format);
    Transforms.setNodes(
      editor,
      { align: isActive ? null : format },
      { match: (n) => Editor.isBlock(editor, n) }
    );
  };

  const insertTable = () => {
    const table = {
      type: "table",
      children: [
        {
          type: "table-row",
          children: [
            { type: "table-cell", children: [{ text: "Cell 1" }] },
            { type: "table-cell", children: [{ text: "Cell 2" }] },
            { type: "table-cell", children: [{ text: "Cell 3" }] },
          ],
        },
        {
          type: "table-row",
          children: [
            { type: "table-cell", children: [{ text: "Cell 4" }] },
            { type: "table-cell", children: [{ text: "Cell 5" }] },
            { type: "table-cell", children: [{ text: "Cell 6" }] },
          ],
        },
      ],
    };
    Transforms.insertNodes(editor, table);
  };

  const insertLink = () => {
    if (isLinkActive(editor)) {
      Transforms.unwrapNodes(editor, {
        match: (n) => SlateElement.isElement(n) && n.type === "link",
      });
    } else {
      const { selection } = editor;
      if (selection && Range.isCollapsed(selection)) {
        alert("Please select some text to create a link.");
        return;
      }
      const url = prompt("Enter the URL:");
      if (!url) return;
      const isValidUrl = /^https?:\/\/[^\s$.?#].[^\s]*$/.test(url);
      if (!isValidUrl) {
        alert("Please enter a valid URL (e.g., https://example.com).");
        return;
      }

      // Wrap the selected text with a link
      Transforms.wrapNodes(
        editor,
        { type: "link", url, children: [] },
        { split: true }
      );
    }
  };

  return (
    <div className="bg-gray-100 p-2 flex flex-wrap gap-1">
      <ToolbarButton
        format="bold"
        icon={<FaBold className="text-black h-5 w-5" />}
        onClick={() => toggleMark("bold")}
        isActive={isMarkActive(editor, "bold")}
        label="Bold (Ctrl+B)"
      />
      <ToolbarButton
        format="italic"
        icon={<FaItalic />}
        onClick={() => toggleMark("italic")}
        isActive={isMarkActive(editor, "italic")}
        label="Italic (Ctrl+I)"
      />
      <ToolbarButton
        format="underline"
        icon={<FaUnderline />}
        onClick={() => toggleMark("underline")}
        isActive={isMarkActive(editor, "underline")}
        label="Underline (Ctrl+U)"
      />
      <ToolbarButton
        format="strikethrough"
        icon={<FaStrikethrough />}
        onClick={() => toggleMark("strikethrough")}
        isActive={isMarkActive(editor, "strikethrough")}
        label="Strikethrough"
      />
      <ToolbarButton
        format="code"
        icon={<FaCode />}
        onClick={() => toggleMark("code")}
        isActive={isMarkActive(editor, "code")}
        label="Code"
      />
      <ToolbarButton
        format="link"
        icon={<FaUnlink />}
        onClick={insertLink}
        isActive={isLinkActive(editor)}
        label="Insert Link"
      />
      <div className="border-l border-gray-300 mx-2 h-6"></div>
      <ToolbarButton
        format="heading-one"
        icon={<LuHeading1 />}
        onClick={() => toggleBlock("heading-one")}
        isActive={isBlockActive(editor, "heading-one")}
        label="Heading 1"
      />
      <ToolbarButton
        format="heading-two"
        icon={<LuHeading2 />}
        onClick={() => toggleBlock("heading-two")}
        isActive={isBlockActive(editor, "heading-two")}
        label="Heading 2"
      />
      <ToolbarButton
        format="block-quote"
        icon={<BsBlockquoteRight />}
        onClick={() => toggleBlock("block-quote")}
        isActive={isBlockActive(editor, "block-quote")}
        label="Blockquote"
      />
      <div className="border-l border-gray-300 mx-2 h-6"></div>
      <ToolbarButton
        format="numbered-list"
        icon={<MdFormatListNumbered />}
        onClick={() => toggleBlock("numbered-list")}
        isActive={isBlockActive(editor, "numbered-list")}
        label="Numbered List"
      />
      <ToolbarButton
        format="bulleted-list"
        icon={<MdFormatListBulleted />}
        onClick={() => toggleBlock("bulleted-list")}
        isActive={isBlockActive(editor, "bulleted-list")}
        label="Bulleted List"
      />
      <div className="border-l border-gray-300 mx-2 h-6"></div>
      <ToolbarButton
        format="left"
        icon={<FaAlignLeft />}
        onClick={() => toggleAlign("left")}
        isActive={isAlignActive(editor, "left")}
        label="Align Left"
      />
      <ToolbarButton
        format="center"
        icon={<FaAlignCenter />}
        onClick={() => toggleAlign("center")}
        isActive={isAlignActive(editor, "center")}
        label="Align Center"
      />
      <ToolbarButton
        format="right"
        icon={<FaAlignRight />}
        onClick={() => toggleAlign("right")}
        isActive={isAlignActive(editor, "right")}
        label="Align Right"
      />
      <div className="border-l border-gray-300 mx-2 h-6"></div>
      <ToolbarButton
        format="table"
        icon={<FaTable />}
        onClick={insertTable}
        isActive={isBlockActive(editor, "table")}
        label="Insert Table"
      />
    </div>
  );
};

// ToolbarButton component
const ToolbarButton = ({ format, icon, onClick, isActive, label }) => (
  <button
    type="button"
    onMouseDown={(event) => {
      event.preventDefault();
      onClick();
    }}
    className={`px-2 py-1 text-black rounded ${
      isActive ? "bg-blue-100" : "hover:bg-gray-200"
    }`}
    title={label}
  >
    {icon}
  </button>
);

// Default initial value for Slate editor
const defaultInitialValue = [
  {
    type: "paragraph",
    children: [{ text: "" }],
  },
];

// Slate plugins and utilities
const withImages = (editor, setUploading, setError) => {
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

// Custom elements
const Element = ({ attributes, children, element }) => {
  const style = element.align ? { textAlign: element.align } : {};
  switch (element.type) {
    case "image":
      return (
        <div {...attributes} style={style}>
          <div contentEditable={false}>
            <img
              src={element.url}
              alt="Uploaded"
              className="max-w-full h-auto my-2"
            />
          </div>
          {children}
        </div>
      );
    case "block-quote":
      return (
        <blockquote
          {...attributes}
          style={style}
          className="border-l-4 pl-4 italic"
        >
          {children}
        </blockquote>
      );
    case "bulleted-list":
      return (
        <ul {...attributes} style={style} className="list-disc pl-6">
          {children}
        </ul>
      );
    case "numbered-list":
      return (
        <ol {...attributes} style={style} className="list-decimal pl-6">
          {children}
        </ol>
      );
    case "list-item":
      return (
        <li {...attributes} style={style}>
          {children}
        </li>
      );
    case "heading-one":
      return (
        <h1 {...attributes} style={style} className="text-2xl font-bold">
          {children}
        </h1>
      );
    case "heading-two":
      return (
        <h2 {...attributes} style={style} className="text-xl font-semibold">
          {children}
        </h2>
      );
    case "table":
      return (
        <table
          {...attributes}
          style={style}
          className="border-collapse border border-gray-300 w-full my-4"
        >
          <tbody>{children}</tbody>
        </table>
      );
    case "table-row":
      return <tr {...attributes}>{children}</tr>;
    case "table-cell":
      return (
        <td {...attributes} className="border border-gray-300 p-2">
          {children}
        </td>
      );
    case "link":
      return (
        <a
          {...attributes}
          href={element.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline"
        >
          {children}
        </a>
      );
    default:
      return (
        <p {...attributes} style={style}>
          {children}
        </p>
      );
  }
};

// Custom leaf formatting
const Leaf = ({ attributes, children, leaf }) => {
  if (leaf.bold) {
    children = <strong>{children}</strong>;
  }
  if (leaf.italic) {
    children = <em>{children}</em>;
  }
  if (leaf.underline) {
    children = <u>{children}</u>;
  }
  if (leaf.strikethrough) {
    children = <s>{children}</s>;
  }
  if (leaf.code) {
    children = <code className="bg-gray-100 px-1 rounded">{children}</code>;
  }
  return <span {...attributes}>{children}</span>;
};

const CreateBlogs = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState(defaultInitialValue);
  const [tags, setTags] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [status, setStatus] = useState("draft");
  const [isFeatured, setIsFeatured] = useState(false);
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const editor = useMemo(
    () =>
      withImages(
        withHistory(withReact(createEditor())),
        setUploading,
        setError
      ),
    []
  );

  const handleFeaturedImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.match("image.*")) {
      setError("Please select an image file (JPEG, PNG, GIF, etc.)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("image", file);
      const response = await postAPI.uploadImage(formData);
      setImage(response.data.image);
      setUploading(false);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
      setUploading(false);
    }
  };

  const removeImage = async () => {
    if (image?.publicId) {
      try {
        await postAPI.deleteImage(image.publicId);
      } catch (err) {
        console.error("Error deleting image:", err);
      }
    }
    setImage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    if (!title.trim()) {
      setError("Title is required");
      setLoading(false);
      return;
    }

    const isContentEmpty =
      !content ||
      !content.some((node) =>
        node.children.some(
          (child) =>
            child.text?.trim() ||
            child.type === "image" ||
            child.type === "link"
        )
      );
    if (isContentEmpty) {
      setError("Content is required");
      setLoading(false);
      return;
    }

    const postData = {
      title,
      content: JSON.stringify(content),
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag),
      metaDescription,
      status,
      isFeatured,
      image,
    };

    try {
      const response = await postAPI.createPost(postData);
      setSuccess("Blog post created successfully!");
      setTimeout(() => {
        if (status === "published") {
          navigate(`/posts/${response.data.slug}`);
        } else {
          navigate("/posts");
        }
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Error creating post");
    } finally {
      setLoading(false);
    }
  };

  // Ensure content is valid before rendering Slate
  if (!content || !Array.isArray(content)) {
    setContent(defaultInitialValue);
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            Create New Blog Post
          </h1>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
                <span>{error}</span>
              </div>
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md mb-6">
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
                <span>{success}</span>
              </div>
            </div>
          )}

          <div className="mb-6">
            <label
              htmlFor="title"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Title *
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter a compelling title for your post"
              required
            />
          </div>

          <div className="mb-6">
            <label
              htmlFor="content"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Content *
            </label>
            <div className="border border-gray-300 rounded-md">
              <Toolbar editor={editor} />
              <Slate
                editor={editor}
                initialValue={content}
                onChange={(value) => setContent(value)}
              >
                <Editable
                  renderElement={Element}
                  renderLeaf={Leaf}
                  placeholder="Write your blog content here..."
                  className="p-4 min-h-[300px]"
                />
              </Slate>
            </div>
            {uploading && (
              <div className="text-sm text-blue-600 mt-2 flex items-center">
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Uploading image...
              </div>
            )}
          </div>

          <div className="mb-6">
            <label
              htmlFor="tags"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Tags
            </label>
            <input
              type="text"
              id="tags"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter comma-separated tags (e.g., technology, react, web development)"
            />
            <p className="text-xs text-gray-500 mt-1">
              Separate tags with commas
            </p>
          </div>

          <div className="mb-6">
            <label
              htmlFor="metaDescription"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Meta Description
            </label>
            <textarea
              id="metaDescription"
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              rows="3"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Brief description for SEO and social media previews"
            ></textarea>
            <p className="text-xs text-gray-500 mt-1">
              {metaDescription.length}/160 characters •
              {metaDescription.length <= 160 ? " Good length" : " Too long"}
            </p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Featured Image
            </label>
            {image ? (
              <div className="border border-gray-300 rounded-md p-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-gray-700">
                    Featured Image
                  </span>
                  <button
                    type="button"
                    onClick={removeImage}
                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                  >
                    Remove
                  </button>
                </div>
                <div className="h-48 overflow-hidden rounded-md">
                  <img
                    src={image.url}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            ) : (
              <div className="border border-dashed border-gray-300 rounded-md p-6 text-center">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFeaturedImageUpload}
                  accept="image/*"
                  className="hidden"
                />
                <svg
                  className="w-12 h-12 text-gray-400 mx-auto mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  ></path>
                </svg>
                <p className="text-sm text-gray-600 mb-2">
                  {uploading ? "Uploading image..." : "Upload a featured image"}
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current.click()}
                  disabled={uploading}
                  className="px-4 py-2 bg-blue-100 text-blue-700 rounded-md text-sm font-medium hover:bg-blue-200 disabled:opacity-50"
                >
                  Select Image
                </button>
                <p className="text-xs text-gray-500 mt-2">
                  JPEG, PNG or GIF. Max 5MB.
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label
                htmlFor="status"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Status
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            <div className="flex items-center">
              <div className="flex items-center h-5">
                <input
                  id="isFeatured"
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
              </div>
              <div className="ml-3 text-sm">
                <label
                  htmlFor="isFeatured"
                  className="font-medium text-gray-700"
                >
                  Featured Post
                </label>
                <p className="text-gray-500">
                  Highlight this post on the homepage
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate("/posts")}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center"
              disabled={loading}
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  {status === "published" ? "Publishing..." : "Saving..."}
                </>
              ) : status === "published" ? (
                "Publish Post"
              ) : (
                "Save as Draft"
              )}
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 mt-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Writing Tips
            </h2>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start">
                <svg
                  className="w-5 h-5 text-green-500 mr-2 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                  ></path>
                </svg>
                <span>Use a compelling title to attract readers</span>
              </li>
              <li className="flex items-start">
                <svg
                  className="w-5 h-5 text-green-500 mr-2 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                  ></path>
                </svg>
                <span>
                  Add relevant tags to help readers discover your content
                </span>
              </li>
              <li className="flex items-start">
                <svg
                  className="w-5 h-5 text-green-500 mr-2 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                  ></path>
                </svg>
                <span>Include a meta description for better SEO results</span>
              </li>
              <li className="flex items-start">
                <svg
                  className="w-5 h-5 text-green-500 mr-2 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                  ></path>
                </svg>
                <span>
                  Use a high-quality featured image to make your post stand out
                </span>
              </li>
              <li className="flex items-start">
                <svg
                  className="w-5 h-5 text-green-500 mr-2 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                  ></path>
                </svg>
                <span>
                  Use the toolbar to format your content, add images, links, or
                  tables
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateBlogs;
