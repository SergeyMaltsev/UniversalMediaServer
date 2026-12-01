/*
 * This file is part of Universal Media Server, based on PS3 Media Server.
 *
 * This program is a free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License as published by the Free
 * Software Foundation; version 2 of the License only.
 *
 * This program is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS
 * FOR A PARTICULAR PURPOSE. See the GNU General Public License for more
 * details.
 *
 * You should have received a copy of the GNU General Public License along with
 * this program; if not, write to the Free Software Foundation, Inc., 51
 * Franklin Street, Fifth Floor, Boston, MA 02110-1301, USA.
 */
// <custom:folders-root> Whole file: "Folder management" page - folder tree, files, actions
import { ActionIcon, Box, Burger, Checkbox, getTreeExpandedState, Group, LoadingOverlay, Paper, Popover, ScrollArea, Stack, Text, Tooltip, TreeNodeData, useTree } from '@mantine/core'
import { useDebouncedValue, useLocalStorage, useMediaQuery } from '@mantine/hooks'
import { IconMenu2, IconMinus, IconPlus } from '@tabler/icons-react'
import axios from 'axios'
import { useEffect, useMemo, useRef, useState } from 'react'

import { I18nInterface } from '../../services/i18n-service'
import { SessionInterface, UmsPermission } from '../../services/session-service'
import {
  deleteFiles,
  deleteFolder,
  DeleteResult,
  findDeletableFolder,
  findExistingFolder,
  findFolderPath,
  FolderCounts,
  FolderFile,
  FolderOptions,
  formatSize,
  getFolderFiles,
  getFolderOptions,
  getFolderTitle,
  getFolderTree,
  getReadStatus,
  markFiles,
  matchesFilter,
  ReadStatus,
  startReadMediaInfo,
} from '../../services/folder-service'
import { showError, showInfo, showWarning } from '../../utils/notifications'
import FolderActions from './FolderActions'
import FolderFiles from './FolderFiles'
import FolderStatusBar from './FolderStatusBar'
import FolderTree, { FolderTreeHeader } from './FolderTree'
import PanelSplitter from './PanelSplitter'
import { useTabletLayout } from '../../utils/tablet-layout'

// Height of the tree and files panels: below the title (no title on a phone)
const panelHeightWithTitle = 'calc(100vh - 157px)'
const panelHeightNoTitle = 'calc(100vh - 122px)'
const actionsMinWidth = 120
const actionsMaxWidth = 400
const treeMinWidth = 200
const treeMaxWidth = 700
// Tablet: narrower tree, the panels scroll sideways instead of cutting / wrapping the names
const tabletTreeMinWidth = 140
const tabletTreeMaxWidth = 500
const tabletFilesMinWidth = 560

export default function FolderManager({ i18n, session }: { i18n: I18nInterface, session: SessionInterface }) {
  const [tree, setTree] = useState<TreeNodeData[]>([])
  const [folder, setFolder] = useState<string>()
  const [files, setFiles] = useState<FolderFile[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  // Custom Settings: the disk buttons are hidden until allowDiskOperations is known to be on
  const [options, setOptions] = useState<FolderOptions>()
  // Kept when another folder is opened: finds the same name in every folder
  const [filter, setFilter] = useState('')
  // The tree is asked again with the filter once typing pauses: only folders with matching files, their counts
  const [treeFilter] = useDebouncedValue(filter.trim(), 300)
  // The expanded folders before a filter expanded them all, back when the filter is cleared
  const expandedBeforeFilter = useRef<Record<string, boolean> | undefined>(undefined)
  // Answers of older tree requests (typing goes on) are dropped
  const treeRequest = useRef(0)
  const [showCount, setShowCount] = useLocalStorage({ key: 'folder-manager-show-count', defaultValue: true })
  const [showPlayed, setShowPlayed] = useLocalStorage({ key: 'folder-manager-show-played', defaultValue: true })
  const [showSize, setShowSize] = useLocalStorage({ key: 'folder-manager-show-size', defaultValue: true })
  // Read at once: the first tree load already uses it
  const [mergeVirtual, setMergeVirtual] = useLocalStorage({ key: 'folder-manager-merge-virtual', defaultValue: true, getInitialValueInEffect: false })
  const shownColumns = { played: showPlayed, files: showCount, size: showSize }
  // Read at once (not in an effect): the first tree load restores this folder
  const [lastFolder, setLastFolder] = useLocalStorage({ key: 'folder-manager-folder', defaultValue: '', getInitialValueInEffect: false })
  const [treeWidth, setTreeWidth] = useLocalStorage({ key: 'folder-manager-tree-width', defaultValue: 340 })
  const [actionsWidth, setActionsWidth] = useLocalStorage({ key: 'folder-manager-actions-width', defaultValue: 250 })
  // Side by side with the splitter from the "md" breakpoint on, stacked below it
  const wide = useMediaQuery('(min-width: 62em)')
  // Tablet ("sm" to "md"): tree and files side by side, the actions in a burger menu over the files
  const tablet = useTabletLayout()
  const [tabletTreeWidth, setTabletTreeWidth] = useLocalStorage({ key: 'folder-manager-tree-width-tablet', defaultValue: 240 })
  const [actionsMenuOpened, setActionsMenuOpened] = useState(false)
  // Burger at the top of the tree: the column and merge checkboxes
  const [treeMenuOpened, setTreeMenuOpened] = useState(false)
  // The name filter field is shown by the filter button of the status bar (saves height)
  const [filterShown, setFilterShown] = useState(false)
  // Phone (neither wide nor tablet): no page title, the panels get its height
  const panelHeight = wide || tablet ? panelHeightWithTitle : panelHeightNoTitle
  const restored = useRef(false)
  const treeController = useTree()
  const canModify = session.havePermission(UmsPermission.settings_modify)
  const canView = canModify || session.havePermission(UmsPermission.settings_view)

  // The list, the status bar and the actions only see the files that match the filter, so
  // "Mark all" / "Delete played" / a selection never reach files hidden by it
  const shownFiles = useMemo(() => files.filter(file => matchesFilter(file.name, filter)), [files, filter])
  const shownSelected = useMemo(() => selected.filter(path => shownFiles.some(file => file.path === path)), [selected, shownFiles])

  const showLoadError = () => showError({ title: i18n.get('Error'), message: i18n.get('FolderDataNotReceived') })
  const showActionError = () => showError({ title: i18n.get('Error'), message: i18n.get('FolderActionFailed') })

  /** @returns the new tree, undefined when the request failed or a newer one was sent */
  const loadTree = async (): Promise<TreeNodeData[] | undefined> => {
    const request = ++treeRequest.current
    try {
      const data = await getFolderTree(mergeVirtual, treeFilter)
      if (request !== treeRequest.current) {
        return undefined
      }
      setTree(data)
      if (treeFilter) {
        // All matching folders open; the user's own expanded state is kept for later
        expandedBeforeFilter.current ??= treeController.expandedState
        treeController.setExpandedState(getTreeExpandedState(data, '*'))
      }
      else if (expandedBeforeFilter.current) {
        treeController.setExpandedState(expandedBeforeFilter.current)
        expandedBeforeFilter.current = undefined
      }
      if (!restored.current) {
        restored.current = true
        restoreFolder(data)
      }
      return data
    }
    catch {
      showLoadError()
      return undefined
    }
  }

  const loadOptions = () => getFolderOptions().then(setOptions).catch(() => setOptions(undefined))

  /** Opens the last opened folder, or its nearest parent that still exists */
  const restoreFolder = (data: TreeNodeData[]) => {
    const path = lastFolder ? findExistingFolder(data, lastFolder) : undefined
    if (!path) {
      return
    }
    findFolderPath(data, path)?.slice(0, -1).forEach(value => treeController.expand(value))
    selectFolder(path)
  }

  useEffect(() => {
    session.stopPlayerSse()
    session.setDocumentI18nTitle('FolderManagement')
    session.setNavbarManage(FolderManager.name)
  }, [])

  useEffect(() => {
    if (canView) {
      loadTree()
    }
  }, [canView, mergeVirtual, treeFilter])

  useEffect(() => {
    if (canView) {
      loadOptions()
    }
  }, [canView])

  /** "Files deleted from disk: n, space freed" or "Moved to the Recycle Bin: n files (size)" */
  const deletedMessage = (result: DeleteResult) => i18n.getFormat([
    result.recycled ? 'i18n@FilesMovedToRecycleBin' : 'i18n@FilesDeletedFromDisk',
    result.deleted.toString(),
    formatSize(result.freed),
  ])

  // Answers of older file requests (another folder clicked meanwhile) are dropped
  const filesRequest = useRef(0)
  // The media info reading job of the "Read media info" button; the open folder for the reload after it
  const [readStatus, setReadStatus] = useState<ReadStatus>()
  const openFolderRef = useRef(folder)
  useEffect(() => {
    openFolderRef.current = folder
  }, [folder])

  /** Reads the media info of the open folder's files on the server, shows the progress, then reloads */
  const readMediaInfo = async () => {
    if (!folder) {
      return
    }
    try {
      let status = await startReadMediaInfo(folder)
      setReadStatus(status)
      while (status.running) {
        await new Promise(resolve => setTimeout(resolve, 1000))
        status = await getReadStatus()
        setReadStatus(status)
      }
      showInfo({ title: i18n.get('ReadMediaInfo'), message: i18n.getFormat(['i18n@MediaInfoRead', status.total.toString()]) })
    }
    catch {
      showActionError()
    }
    setReadStatus(undefined)
    if (openFolderRef.current) {
      loadFiles(openFolderRef.current, true)
    }
    loadTree()
  }

  const loadFiles = async (path: string, keepSelection: boolean) => {
    const request = ++filesRequest.current
    setBusy(true)
    try {
      const folderFiles = await getFolderFiles(path)
      if (request === filesRequest.current) {
        setFiles(folderFiles)
        setSelected(current => keepSelection ? current.filter(value => folderFiles.some(file => file.path === value)) : [])
      }
    }
    catch {
      if (request === filesRequest.current) {
        setFiles([])
        showLoadError()
      }
    }
    if (request === filesRequest.current) {
      setBusy(false)
    }
  }

  const openFolder = (path: string) => {
    setFolder(path)
    setLastFolder(path)
    loadFiles(path, false)
  }

  const selectFolder = (path: string) => {
    if (path !== folder) {
      openFolder(path)
    }
  }

  const mark = async (paths: string[], played: boolean) => {
    if (!folder) {
      return
    }
    try {
      const result = await markFiles(paths, played)
      if (result.skipped > 0) {
        showWarning({ title: i18n.get('FolderNotMonitored'), message: i18n.getFormat(['i18n@FilesNotMarked', result.skipped.toString()]) })
      }
    }
    catch {
      showActionError()
    }
    await loadFiles(folder, true)
    loadTree()
  }

  /** The failed names, with the reason the server refused them (link on the path, no Recycle Bin, ...) */
  const showNotDeleted = (result: DeleteResult, fallback: string) => showError({
    title: i18n.get('FilesNotDeleted'),
    message: (result.reason ? i18n.get('DeleteRefused' + result.reason) + ': ' : '') + (result.failed.join(', ') || fallback),
  })

  /** 409: the Recycle Bin setting changed since the page warned; reload it, the user tries again */
  const showDeleteError = (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 409) {
      loadOptions()
      showError({ title: i18n.get('Error'), message: i18n.get('RecycleBinSettingChanged') })
    }
    else {
      showActionError()
    }
  }

  const remove = async (paths: string[]) => {
    if (!folder || !options) {
      return
    }
    try {
      const result = await deleteFiles(paths, options.useRecycleBin)
      showInfo({
        title: i18n.get('DeleteFromDisk'),
        message: deletedMessage(result),
      })
      if (result.failed.length > 0) {
        showNotDeleted(result, '')
      }
    }
    catch (error) {
      showDeleteError(error)
    }
    await loadFiles(folder, false)
    loadTree()
  }

  // Only a real folder below a shared folder can be deleted; the counts come from the tree. Not while
  // filtering: the filtered tree counts only the matching files, the delete takes all of them
  const deletableNode = folder && !filter.trim() && !treeFilter ? findDeletableFolder(tree, folder) : undefined

  /** Deletes the open folder with its content, then opens its parent */
  const removeFolder = async (path: string) => {
    if (!options) {
      return
    }
    setBusy(true)
    try {
      const result = await deleteFolder(path, options.useRecycleBin)
      if (result.removed) {
        showInfo({
          title: i18n.get('DeleteFolderFromDisk'),
          message: deletedMessage(result),
        })
      }
      if (result.failed.length > 0 || !result.removed) {
        showNotDeleted(result, path)
      }
    }
    catch (error) {
      showDeleteError(error)
    }
    setBusy(false)
    const data = await loadTree()
    const parent = data && findExistingFolder(data, path)
    if (parent) {
      openFolder(parent)
    }
  }

  if (!canView) {
    return (
      <Box style={{ maxWidth: 1024 }} mx="auto">
        <Text c="red">{i18n.get('YouDontHaveAccessArea')}</Text>
      </Box>
    )
  }

  const folderTree = (
    <FolderTree
      i18n={i18n}
      tree={treeController}
      data={tree}
      selected={folder}
      shown={shownColumns}
      onSelect={selectFolder}
    />
  )

  /** Burger with the tree settings (count columns, merging of virtual folders) */
  const treeMenu = (
    <Popover opened={treeMenuOpened} onChange={setTreeMenuOpened} position="bottom-start" shadow="md" withArrow>
      <Popover.Target>
        <Tooltip label={i18n.get('Options')} withArrow>
          <ActionIcon
            variant={treeMenuOpened ? 'light' : 'default'}
            size="sm"
            aria-label={i18n.get('Options')}
            aria-expanded={treeMenuOpened}
            onClick={() => setTreeMenuOpened(opened => !opened)}
          >
            <IconMenu2 size={16} />
          </ActionIcon>
        </Tooltip>
      </Popover.Target>
      <Popover.Dropdown>
        <Stack gap={8}>
          <Checkbox size="xs" label={i18n.get('ShowFolderPlayedCount')} checked={showPlayed} onChange={event => setShowPlayed(event.currentTarget.checked)} />
          <Checkbox size="xs" label={i18n.get('ShowFolderFilesCount')} checked={showCount} onChange={event => setShowCount(event.currentTarget.checked)} />
          <Checkbox size="xs" label={i18n.get('ShowFolderSize')} checked={showSize} onChange={event => setShowSize(event.currentTarget.checked)} />
          <Tooltip label={i18n.get('MergeVirtualFoldersHint')} multiline w={280} withArrow position="bottom-start">
            <Checkbox
              size="xs"
              label={i18n.get('MergeVirtualFolders')}
              checked={mergeVirtual}
              onChange={event => setMergeVirtual(event.currentTarget.checked)}
            />
          </Tooltip>
        </Stack>
      </Popover.Dropdown>
    </Popover>
  )

  /** Top row of the tree panel: the settings burger, expand all, collapse all */
  const treeToolbar = (
    <Group gap={4} wrap="nowrap" style={{ flexShrink: 0 }}>
      {treeMenu}
      <Tooltip label={i18n.get('FolderTreeExpandAll')} withArrow>
        <ActionIcon variant="default" size="sm" aria-label={i18n.get('FolderTreeExpandAll')} onClick={() => treeController.expandAllNodes()}>
          <IconPlus size={16} />
        </ActionIcon>
      </Tooltip>
      <Tooltip label={i18n.get('FolderTreeCollapseAll')} withArrow>
        <ActionIcon variant="default" size="sm" aria-label={i18n.get('FolderTreeCollapseAll')} onClick={() => treeController.collapseAllNodes()}>
          <IconMinus size={16} />
        </ActionIcon>
      </Tooltip>
    </Group>
  )

  const treePanel = (
    // As high as the files panel; the tree takes all the height below the top row
    <Paper withBorder p="xs" h={panelHeight} style={{ display: 'flex', flexDirection: 'column' }}>
      {tablet
        ? (
            <>
              {treeToolbar}
              {/* As wide as the longest name (scrolls sideways); the column icons scroll with the counts */}
              <ScrollArea style={{ flex: 1, minHeight: 0 }}>
                <Box w="max-content" miw="100%">
                  <Box pos="sticky" top={0} bg="var(--mantine-color-body)" style={{ zIndex: 1 }}>
                    <FolderTreeHeader i18n={i18n} shown={shownColumns} />
                  </Box>
                  {folderTree}
                </Box>
              </ScrollArea>
            </>
          )
        : (
            <>
              {/* The buttons and the column icons share one row */}
              <Group gap="xs" wrap="nowrap" justify="space-between" align="flex-start">
                {treeToolbar}
                <FolderTreeHeader i18n={i18n} shown={shownColumns} />
              </Group>
              <ScrollArea style={{ flex: 1, minHeight: 0 }}>
                {folderTree}
              </ScrollArea>
            </>
          )}
    </Paper>
  )

  const folderActions = (
    <FolderActions
      i18n={i18n}
      canModify={canModify}
      files={shownFiles}
      selected={shownSelected}
      busy={busy}
      onMark={mark}
      onDelete={remove}
      folder={deletableNode ? folder : undefined}
      folderCounts={deletableNode?.nodeProps as FolderCounts | undefined}
      onDeleteFolder={removeFolder}
      readStatus={readStatus}
      onRead={readMediaInfo}
      options={options}
    />
  )

  const folderTitle = <Text size="sm" fw={500} truncate px="xs" pb="xs">{folder ? getFolderTitle(folder) : i18n.get('SelectFolder')}</Text>

  /** Tablet: the actions in a menu opened by the burger at the right of the folder title */
  const actionsMenu = (
    <Popover
      opened={actionsMenuOpened}
      onChange={setActionsMenuOpened}
      position="bottom-end"
      width={260}
      shadow="md"
      withArrow
      // A confirmation dialog of an action closes the menu (click outside): its state must stay
      keepMounted
    >
      <Popover.Target>
        <Tooltip label={i18n.get('FolderActionsMenu')} withArrow>
          <Burger
            size="sm"
            opened={actionsMenuOpened}
            aria-label={i18n.get('FolderActionsMenu')}
            onClick={() => setActionsMenuOpened(opened => !opened)}
          />
        </Tooltip>
      </Popover.Target>
      <Popover.Dropdown>
        <ScrollArea.Autosize mah={`calc(${panelHeight} - 40px)`}>
          {folderActions}
        </ScrollArea.Autosize>
      </Popover.Dropdown>
    </Popover>
  )

  const folderFiles = folder && (
    <FolderFiles
      i18n={i18n}
      files={shownFiles}
      selected={shownSelected}
      setSelected={setSelected}
      emptyText={files.length > 0 ? i18n.get('NoFilesMatchFilter') : undefined}
    />
  )

  const filesPanel = (
    // Same height as the tree panel, the list takes what the title and the status bar leave
    <Paper withBorder p="xs" pos="relative" h={panelHeight} style={{ display: 'flex', flexDirection: 'column' }}>
      <LoadingOverlay visible={busy} overlayProps={{ blur: 1 }} />
      {tablet
        ? (
            <Group gap="xs" wrap="nowrap" justify="space-between" align="flex-start">
              <Box miw={0}>{folderTitle}</Box>
              {actionsMenu}
            </Group>
          )
        : folderTitle}
      <ScrollArea style={{ flex: 1, minHeight: 0 }}>
        {/* Tablet: the table keeps a readable width, the panel scrolls sideways */}
        {tablet ? <Box miw={tabletFilesMinWidth}>{folderFiles}</Box> : folderFiles}
      </ScrollArea>
      {/* Also without an open folder: the filter button narrows the tree too */}
      <FolderStatusBar
        i18n={i18n}
        files={shownFiles}
        selected={shownSelected}
        showTotals={!!folder}
        filter={filter}
        onFilterChange={setFilter}
        filterShown={filterShown}
        onFilterShownChange={setFilterShown}
      />
    </Paper>
  )

  const actionsPanel = (
    <Paper withBorder p="sm">
      {folderActions}
    </Paper>
  )

  return (
    <Box>
      {(wide || tablet) && <Text size="md" fw={500} mb="xs">{i18n.get('FolderManagement')}</Text>}
      {wide
        ? (
            <Group gap={0} align="flex-start" wrap="nowrap">
              <Box w={treeWidth} style={{ flexShrink: 0 }}>{treePanel}</Box>
              <PanelSplitter width={treeWidth} min={treeMinWidth} max={treeMaxWidth} onChange={setTreeWidth} />
              <Box miw={0} style={{ flexGrow: 1 }}>{filesPanel}</Box>
              <PanelSplitter width={actionsWidth} min={actionsMinWidth} max={actionsMaxWidth} resizesRight onChange={setActionsWidth} />
              <Box w={actionsWidth} style={{ flexShrink: 0 }}>{actionsPanel}</Box>
            </Group>
          )
        : tablet
          ? (
              <Group gap={0} align="flex-start" wrap="nowrap">
                <Box w={tabletTreeWidth} style={{ flexShrink: 0 }}>{treePanel}</Box>
                <PanelSplitter width={tabletTreeWidth} min={tabletTreeMinWidth} max={tabletTreeMaxWidth} onChange={setTabletTreeWidth} />
                <Box miw={0} style={{ flexGrow: 1 }}>{filesPanel}</Box>
              </Group>
            )
          : (
              <Stack>
                {treePanel}
                {filesPanel}
                {actionsPanel}
              </Stack>
            )}
    </Box>
  )
}
// </custom:folders-root>
