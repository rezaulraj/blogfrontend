import React from "react";
import ToolbarButton from "./ToolbarButton";

const Toolbar = ({ editor, }) => {
  return (
    <div className="bg-gray-100 p-2 flex flex-wrap gap-1">
      <ToolbarButton
        format="bold"
        icon="M12 4v16m8-8H4"
        onClick={() => toggleMark(editor, "bold")}
        isActive={isMarkActive(editor, "bold")}
        label="Bold (Ctrl+B)"
      />
      <ToolbarButton
        format="italic"
        icon="M15 4l-8 8 8 8"
        onClick={() => toggleMark(editor, "italic")}
        isActive={isMarkActive(editor, "italic")}
        label="Italic (Ctrl+I)"
      />
      <ToolbarButton
        format="underline"
        icon="M5 18h14M12 4v14"
        onClick={() => toggleMark(editor, "underline")}
        isActive={isMarkActive(editor, "underline")}
        label="Underline (Ctrl+U)"
      />
      <ToolbarButton
        format="strikethrough"
        icon="M5 12h14"
        onClick={() => toggleMark(editor, "strikethrough")}
        isActive={isMarkActive(editor, "strikethrough")}
        label="Strikethrough"
      />
      <ToolbarButton
        format="code"
        icon="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
        onClick={() => toggleMark(editor, "code")}
        isActive={isMarkActive(editor, "code")}
        label="Code"
      />

      <div className="border-l border-gray-300 mx-2 h-6"></div>

      <ToolbarButton
        format="heading-one"
        icon="M3 12h18M3 6h18M3 18h18"
        onClick={() => toggleBlock(editor, "heading-one")}
        isActive={isBlockActive(editor, "heading-one")}
        label="Heading 1"
      />
      <ToolbarButton
        format="heading-two"
        icon="M3 12h18M3 6h12M3 18h12"
        onClick={() => toggleBlock(editor, "heading-two")}
        isActive={isBlockActive(editor, "heading-two")}
        label="Heading 2"
      />
      <ToolbarButton
        format="block-quote"
        icon="M9 5h12M9 12h12M9 19h12"
        onClick={() => toggleBlock(editor, "block-quote")}
        isActive={isBlockActive(editor, "block-quote")}
        label="Blockquote"
      />

      <div className="border-l border-gray-300 mx-2 h-6"></div>

      <ToolbarButton
        format="numbered-list"
        icon="M8 7h12m-12 6h12m-12 6h12"
        onClick={() => toggleBlock(editor, "numbered-list")}
        isActive={isBlockActive(editor, "numbered-list")}
        label="Numbered List"
      />
      <ToolbarButton
        format="bulleted-list"
        icon="M8 7h12m-12 6h12m-12 6h12"
        onClick={() => toggleBlock(editor, "bulleted-list")}
        isActive={isBlockActive(editor, "bulleted-list")}
        label="Bulleted List"
      />

      <div className="border-l border-gray-300 mx-2 h-6"></div>

      <ToolbarButton
        format="left"
        icon="M3 12h18M3 6h18M3 18h18"
        onClick={() => toggleAlign(editor, "left")}
        isActive={isAlignActive(editor, "left")}
        label="Align Left"
      />
      <ToolbarButton
        format="center"
        icon="M3 12h18M3 6h18M3 18h18"
        onClick={() => toggleAlign(editor, "center")}
        isActive={isAlignActive(editor, "center")}
        label="Align Center"
      />
      <ToolbarButton
        format="right"
        icon="M3 12h18M3 6h18M3 18h18"
        onClick={() => toggleAlign(editor, "right")}
        isActive={isAlignActive(editor, "right")}
        label="Align Right"
      />

      <div className="border-l border-gray-300 mx-2 h-6"></div>

      <ToolbarButton
        format="table"
        icon="M4 6h16M4 10h16M4 14h16M4 18h16"
        onClick={() => insertTable(editor)}
        isActive={false}
        label="Insert Table"
      />
    </div>
  );
};

export default Toolbar;
