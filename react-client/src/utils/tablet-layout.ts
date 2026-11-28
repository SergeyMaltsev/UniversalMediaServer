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
// <custom:common> Whole file: tablet layout of the web UI
import { useMantineTheme } from '@mantine/core'
import { useMediaQuery } from '@mantine/hooks'

/** Width of the icon-only navbar of the settings pages on a tablet */
export const navbarIconsWidth = 60

/**
 * True on a tablet: from the "sm" breakpoint (the navbar is shown, not a burger)
 * below "md" (the full navbar and the side panels do not fit).
 */
export function useTabletLayout(): boolean {
  const theme = useMantineTheme()
  const isSmall = useMediaQuery(`(min-width: ${theme.breakpoints.sm})`, false, { getInitialValueInEffect: false })
  const isMedium = useMediaQuery(`(min-width: ${theme.breakpoints.md})`, false, { getInitialValueInEffect: false })
  return !!isSmall && !isMedium
}
// </custom:common>
