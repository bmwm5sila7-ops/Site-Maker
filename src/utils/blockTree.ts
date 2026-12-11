import { cloneBlock } from '../data/catalog';
import { SiteBlock } from '../types/builder';

export function findBlockById(blocks: SiteBlock[], id: string | null): SiteBlock | null {
  if (!id) return null;
  for (const block of blocks) {
    if (block.id === id) return block;
    if (block.props.columns) {
      for (const col of block.props.columns) {
        const found = findBlockById(col, id);
        if (found) return found;
      }
    }
    if (block.props.children) {
      const found = findBlockById(block.props.children, id);
      if (found) return found;
    }
  }
  return null;
}

export function updateBlockInTree(
  blocks: SiteBlock[],
  id: string,
  updater: (block: SiteBlock) => SiteBlock
): SiteBlock[] {
  return blocks.map((block) => {
    if (block.id === id) {
      return updater(block);
    }
    let nextBlock = block;
    if (block.props.columns) {
      const nextCols = block.props.columns.map((col) => updateBlockInTree(col, id, updater));
      nextBlock = { ...nextBlock, props: { ...nextBlock.props, columns: nextCols } };
    }
    if (block.props.children) {
      const nextChildren = updateBlockInTree(block.props.children, id, updater);
      nextBlock = { ...nextBlock, props: { ...nextBlock.props, children: nextChildren } };
    }
    return nextBlock;
  });
}

export function removeBlockFromTree(blocks: SiteBlock[], id: string): SiteBlock[] {
  return blocks
    .filter((block) => block.id !== id)
    .map((block) => {
      let nextBlock = block;
      if (block.props.columns) {
        nextBlock = {
          ...nextBlock,
          props: {
            ...nextBlock.props,
            columns: block.props.columns.map((col) => removeBlockFromTree(col, id)),
          },
        };
      }
      if (block.props.children) {
        nextBlock = {
          ...nextBlock,
          props: {
            ...nextBlock.props,
            children: removeBlockFromTree(block.props.children, id),
          },
        };
      }
      return nextBlock;
    });
}

export function duplicateBlockInTree(blocks: SiteBlock[], id: string): SiteBlock[] {
  const result: SiteBlock[] = [];
  for (const block of blocks) {
    if (block.id === id) {
      result.push(block);
      result.push(cloneBlock(block));
    } else {
      let nextBlock = block;
      if (block.props.columns) {
        nextBlock = {
          ...nextBlock,
          props: {
            ...nextBlock.props,
            columns: block.props.columns.map((col) => duplicateBlockInTree(col, id)),
          },
        };
      }
      if (block.props.children) {
        nextBlock = {
          ...nextBlock,
          props: {
            ...nextBlock.props,
            children: duplicateBlockInTree(block.props.children, id),
          },
        };
      }
      result.push(nextBlock);
    }
  }
  return result;
}

export function moveBlockInTree(
  blocks: SiteBlock[],
  id: string,
  direction: 'up' | 'down'
): SiteBlock[] {
  const index = blocks.findIndex((b) => b.id === id);
  if (index !== -1) {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= blocks.length) return blocks;
    const next = [...blocks];
    const [item] = next.splice(index, 1);
    next.splice(targetIndex, 0, item);
    return next;
  }

  return blocks.map((block) => {
    let nextBlock = block;
    if (block.props.columns) {
      nextBlock = {
        ...nextBlock,
        props: {
          ...nextBlock.props,
          columns: block.props.columns.map((col) => moveBlockInTree(col, id, direction)),
        },
      };
    }
    if (block.props.children) {
      nextBlock = {
        ...nextBlock,
        props: {
          ...nextBlock.props,
          children: moveBlockInTree(block.props.children, id, direction),
        },
      };
    }
    return nextBlock;
  });
}

export function addChildToContainer(
  blocks: SiteBlock[],
  containerId: string,
  newChild: SiteBlock,
  columnIndex?: number
): SiteBlock[] {
  return blocks.map((block) => {
    if (block.id === containerId) {
      if (block.type === 'columns' && typeof columnIndex === 'number') {
        const cols = [...(block.props.columns || [[], []])];
        while (cols.length <= columnIndex) cols.push([]);
        cols[columnIndex] = [...cols[columnIndex], newChild];
        return { ...block, props: { ...block.props, columns: cols } };
      }
      if (block.type === 'backgroundSection') {
        const children = [...(block.props.children || []), newChild];
        return { ...block, props: { ...block.props, children } };
      }
    }

    let nextBlock = block;
    if (block.props.columns) {
      nextBlock = {
        ...nextBlock,
        props: {
          ...nextBlock.props,
          columns: block.props.columns.map((col) =>
            addChildToContainer(col, containerId, newChild, columnIndex)
          ),
        },
      };
    }
    if (block.props.children) {
      nextBlock = {
        ...nextBlock,
        props: {
          ...nextBlock.props,
          children: addChildToContainer(block.props.children, containerId, newChild, columnIndex),
        },
      };
    }
    return nextBlock;
  });
}
