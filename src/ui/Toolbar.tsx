import { Button, Group, SegmentedControl, Tooltip } from '@mantine/core';
import { IconPointer, IconRuler2, IconTrash } from '@tabler/icons-react';
import { useStore, type Tool } from '../state/store';

/** Chooses what a click in the 3D view does. */
export function Toolbar() {
  const tool = useStore((s) => s.tool);
  const count = useStore((s) => s.measures.length);
  const { setTool, clearMeasures } = useStore.getState();
  return (
    <Group className="toolbar" data-ui gap={6} wrap="nowrap">
      <SegmentedControl
        size="xs"
        value={tool}
        onChange={(v) => setTool(v as Tool)}
        aria-label="Tool"
        data={[
          { value: 'select', label: <span className="tool-label"><IconPointer size={14} /> Select</span> },
          { value: 'measure', label: <span className="tool-label"><IconRuler2 size={14} /> Measure</span> },
        ]}
      />
      {count > 0 && (
        <Tooltip label="Remove all measurements" withArrow>
          <Button size="compact-xs" variant="default" leftSection={<IconTrash size={13} />} onClick={clearMeasures}>
            {count}
          </Button>
        </Tooltip>
      )}
    </Group>
  );
}
