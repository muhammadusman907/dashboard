import React, { useEffect, useState } from 'react'
import 'draft-js/dist/Draft.css'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../ui/tooltip'
import { Button } from '../../../ui/button'
import {
  Bold,
  Italic,
  Underline,
  // AlignLeft,
  // AlignCenter,
  // AlignRight,
  // AlignJustify,
  List,
  ListOrdered,
  // Quote,
  // Link,
  Undo,
  Redo,
  // Code,
} from 'lucide-react'
import {
  Editor as DraftEditor,
  EditorState,
  RichUtils,
  ContentState,
  // Modifier,
  convertFromHTML,
} from 'draft-js'
import { stateToHTML } from 'draft-js-export-html'

export type RichTextEditorProps = {
  value: string
  onChange: (value: string) => void
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange }) => {
  const [editorState, setEditorState] = useState(() =>
    value
      ? EditorState.createWithContent(
          ContentState.createFromBlockArray(
            convertFromHTML(value).contentBlocks,
            convertFromHTML(value).entityMap
          )
        )
      : EditorState.createEmpty()
  )
  const Editor = DraftEditor as unknown as React.ComponentType<any>

  const handleEditorChange = (state: EditorState) => {
    setEditorState(state)
    const contentState = state.getCurrentContent()
    const html = stateToHTML(contentState)
    console.log('HTML content:', typeof html, html)
    onChange(html)
  }

  const applyCommand = (command: string) => {
    setEditorState(RichUtils.toggleInlineStyle(editorState, command))
  }

  const toggleBlockType = (blockType: string) => {
    setEditorState(RichUtils.toggleBlockType(editorState, blockType))
  }

  // const addLink = () => {
  //   const selection = editorState.getSelection()
  //   if (!selection.isCollapsed()) {
  //     const contentState = editorState.getCurrentContent()
  //     const contentStateWithEntity = contentState.createEntity(
  //       'LINK',
  //       'MUTABLE',
  //       {
  //         url: 'https://example.com',
  //       }
  //     )
  //     const entityKey = contentStateWithEntity.getLastCreatedEntityKey()
  //     const contentStateWithLink = Modifier.applyEntity(
  //       contentStateWithEntity,
  //       selection,
  //       entityKey
  //     )
  //     const newEditorState = EditorState.push(
  //       editorState,
  //       contentStateWithLink,
  //       'apply-entity'
  //     )
  //     setEditorState(newEditorState)
  //   }
  // }
  useEffect(() => {
    if (value) {
      const currentContent = editorState.getCurrentContent()
      const contentHTML = stateToHTML(currentContent)

      // Normalize both HTML strings for consistent comparison
      const normalizedValue = value.trim().replace(/\s+/g, ' ')
      const normalizedHTML = contentHTML.trim().replace(/\s+/g, ' ')

      if (normalizedValue !== normalizedHTML) {
        const blocksFromHTML = convertFromHTML(value)
        const contentState = ContentState.createFromBlockArray(
          blocksFromHTML.contentBlocks,
          blocksFromHTML.entityMap
        )
        setEditorState(EditorState.createWithContent(contentState))
      }
    }
  }, [value])
  return (
    <div className="border rounded-md p-4 !bg-white">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-2 mb-4 border-b pb-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => applyCommand('BOLD')}
              >
                <Bold className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Bold</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => applyCommand('ITALIC')}
              >
                <Italic className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Italic</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => applyCommand('UNDERLINE')}
              >
                <Underline className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Underline</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* Alignment */}
        {/* {[
          { Icon: AlignLeft, label: 'Align Left', type: 'left-align' },
          { Icon: AlignCenter, label: 'Align Center', type: 'center-align' },
          { Icon: AlignRight, label: 'Align Right', type: 'right-align' },
          { Icon: AlignJustify, label: 'Justify', type: 'justify-align' },
        ].map(({ Icon, label, type }) => (
          <TooltipProvider key={type}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => toggleBlockType(type)}
                >
                  <Icon className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{label}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ))} */}

        {/* List and Quote */}
        {[
          { Icon: List, label: 'Unordered List', type: 'unordered-list-item' },
          {
            Icon: ListOrdered,
            label: 'Ordered List',
            type: 'ordered-list-item',
          },
          // { Icon: Quote, label: 'Blockquote', type: 'blockquote' },
          // { Icon: Code, label: 'Code Block', type: 'code-block' },
        ].map(({ Icon, label, type }) => (
          <TooltipProvider key={type}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => toggleBlockType(type)}
                >
                  <Icon className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{label}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ))}

        {/* Link */}
        {/* <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={addLink}
              >
                <Link className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Add Link</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider> */}

        {/* Undo and Redo */}
        {[
          { Icon: Undo, label: 'Undo', action: 'undo' },
          { Icon: Redo, label: 'Redo', action: 'redo' },
        ].map(({ Icon, label, action }) => (
          <TooltipProvider key={action}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() =>
                    setEditorState(
                      EditorState[action === 'undo' ? 'undo' : 'redo'](
                        editorState
                      )
                    )
                  }
                >
                  <Icon className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{label}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ))}
      </div>

      {/* Draft.js Editor */}
      <div className="border p-2 rounded-md min-h-[150px]">
        <Editor
          editorState={editorState}
          onChange={handleEditorChange}
          className="min-h-[200px] resize-none"
        />
      </div>
    </div>
  )
}

export default RichTextEditor
