export function getMenuSearchExpansion(nodes: Api.Setting.MenuTree[], keyword: string): number[] {
  const keys: number[] = []

  function visit(node: Api.Setting.MenuTree): boolean {
    const matches = (node.children ?? []).map(visit).some(Boolean)
    if (matches) keys.push(node.id)
    return matches || node.name.toLowerCase().includes(keyword.toLowerCase())
  }

  if (keyword) nodes.forEach(visit)
  return keys
}

export function getSelectedMenuIds(nodes: Api.Setting.MenuTree[], checkedKeys: number[]): number[] {
  const checked = new Set(checkedKeys)
  const selected: number[] = []

  function visit(node: Api.Setting.MenuTree): boolean {
    const isSelected = node.children?.length ? node.children.map(visit).some(Boolean) : checked.has(node.id)
    if (isSelected) selected.push(node.id)
    return isSelected
  }

  nodes.forEach(visit)
  return selected
}
