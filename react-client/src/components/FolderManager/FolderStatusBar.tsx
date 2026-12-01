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
// <custom:folders-root> Whole file: status bar under the files of the "Folder management" page
import { ActionIcon, CloseButton, Group, Stack, Text, TextInput, Tooltip } from '@mantine/core'
import { IconEye, IconFilter, IconMovie, IconSquareCheck } from '@tabler/icons-react'
import { useEffect, useRef } from 'react'

import { I18nInterface } from '../../services/i18n-service'
import { accentColor, FolderFile, formatSize } from '../../services/folder-service'

function Total({ icon, label, files, color }: { icon: React.ReactNode, label: string, files: FolderFile[], color?: string }) {
  const size = files.reduce((sum, file) => sum + file.size, 0)
  return (
    <Group gap={4} wrap="nowrap" c={color ?? 'dimmed'}>
      {icon}
      <Text size="xs">{`${label}: ${files.length} (${formatSize(size)})`}</Text>
    </Group>
  )
}

/**
 * The name filter button (shows / hides the filter field above the totals; hiding it clears the filter),
 * then the count and size of the selected, played and all files of the folder
 */
export default function FolderStatusBar({
  i18n,
  files,
  selected,
  showTotals,
  filter,
  onFilterChange,
  filterShown,
  onFilterShownChange,
}: {
  i18n: I18nInterface
  files: FolderFile[]
  selected: string[]
  /** false while no folder is open */
  showTotals: boolean
  filter: string
  onFilterChange: (filter: string) => void
  filterShown: boolean
  onFilterShownChange: (shown: boolean) => void
}) {
  // The field gets the focus when the button shows it
  const filterInput = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (filterShown) {
      filterInput.current?.focus()
    }
  }, [filterShown])

  // The cross: the field stays open with the cursor in it
  const clearFilter = () => {
    onFilterChange('')
    filterInput.current?.focus()
  }

  const hideFilter = () => {
    onFilterChange('')
    onFilterShownChange(false)
  }

  return (
    <Stack gap={6} px="xs" pt={6} style={{ borderTop: '1px solid var(--mantine-color-default-border)' }}>
      {filterShown && (
        <TextInput
          ref={filterInput}
          size="xs"
          leftSection={<IconFilter size={14} />}
          placeholder={i18n.get('FilterByName')}
          value={filter}
          onChange={event => onFilterChange(event.currentTarget.value)}
          onKeyDown={event => event.key === 'Escape' && hideFilter()}
          rightSection={filter && <CloseButton size="sm" aria-label={i18n.get('Clear')} onClick={clearFilter} />}
        />
      )}
      <Group gap="lg" wrap="wrap">
        {/* At the side: above the button it would cover the field it opens */}
        <Tooltip label={i18n.get('FilterByName')} withArrow position="right">
          <ActionIcon
            size="sm"
            variant={filterShown ? 'light' : 'subtle'}
            aria-label={i18n.get('FilterByName')}
            aria-pressed={filterShown}
            onClick={() => filterShown ? hideFilter() : onFilterShownChange(true)}
          >
            <IconFilter size={14} />
          </ActionIcon>
        </Tooltip>
        {showTotals && (
          <>
            <Total
              icon={<IconSquareCheck size={14} />}
              label={i18n.get('FilesSelected')}
              files={files.filter(file => selected.includes(file.path))}
            />
            <Total
              icon={<IconEye size={14} />}
              label={i18n.get('FilesPlayed')}
              files={files.filter(file => file.played)}
              color={accentColor}
            />
            <Total icon={<IconMovie size={14} />} label={i18n.get('FilesTotal')} files={files} />
          </>
        )}
      </Group>
    </Stack>
  )
}
// </custom:folders-root>
