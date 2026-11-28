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
// <custom:common> Whole file: navbar button of the settings pages, icon-only on a tablet
import { Button, ButtonProps, Tooltip } from '@mantine/core'
import { cloneElement, isValidElement } from 'react'

import { useTabletLayout } from '../../utils/tablet-layout'

/**
 * A navbar button of the settings pages (same props as the Mantine Button).
 * On a tablet only its icon is shown, a bit larger, the label is the hint.
 */
export default function NavbarButton({
  leftSection,
  children,
  onClick,
  ...props
}: ButtonProps & { onClick?: () => void }) {
  const tablet = useTabletLayout()
  if (!tablet) {
    return <Button {...props} leftSection={leftSection} onClick={onClick}>{children}</Button>
  }
  const icon = isValidElement<{ size?: number }>(leftSection) ? cloneElement(leftSection, { size: 20 }) : leftSection
  return (
    <Tooltip label={children} position="right" withArrow>
      <Button
        {...props}
        size="md"
        px={0}
        aria-label={typeof children === 'string' ? children : undefined}
        onClick={onClick}
        styles={{ inner: { justifyContent: 'center' } }}
      >
        {icon}
      </Button>
    </Tooltip>
  )
}
// </custom:common>
