import { ActionIcon, Button, Group, Kbd, SegmentedControl, Slider, Stack, Switch, Text, Tooltip, UnstyledButton } from '@mantine/core';
import { IconRuler2, IconTrash, IconWalk } from '@tabler/icons-react';
import { LEVELS, ROOMS } from '../model/apartment.ts';
import { formatLength, lengthOf } from '../scene/Measure';
import { QUALITY, type QualityId } from '../scene/quality';
import { roomAnchor, useStore } from '../state/store';
import { sizeLabel } from './format';

const LISTED = ROOMS.filter((r) => r.floor !== false);

export function ViewTab() {
  const mode = useStore((s) => s.mode);
  const top = useStore((s) => s.visibleLevel);
  const current = useStore((s) => (s.mode === 'walk' ? s.player.roomId : null));
  const ao = useStore((s) => s.ao);
  const shadows = useStore((s) => s.shadows);
  const context = useStore((s) => s.context);
  const quality = useStore((s) => s.quality);
  const autoResolution = useStore((s) => s.autoResolution);
  const dpr = useStore((s) => s.dpr);
  const fps = useStore((s) => s.fps);
  const walkFov = useStore((s) => s.walkFov);
  const eyeHeight = useStore((s) => s.eyeHeight);
  const lookSpeed = useStore((s) => s.lookSpeed);
  const tool = useStore((s) => s.tool);
  const measures = useStore((s) => s.measures);
  const { setMode, setVisibleLevel, goToRoom, walkTo, patch, setQuality, setTool, removeMeasure, clearMeasures } = useStore.getState();

  return (
    <Stack gap="lg">
      <Stack gap={6}>
        <div className="section-title">Camera</div>
        <SegmentedControl
          fullWidth
          value={mode}
          onChange={(v) => setMode(v as 'orbit' | 'walk')}
          data={[
            { value: 'orbit', label: 'Overview' },
            { value: 'walk', label: 'Walk through' },
          ]}
        />
      </Stack>

      {mode === 'orbit' && (
        <Stack gap={6}>
          <div className="section-title">Show up to</div>
          <SegmentedControl
            fullWidth
            size="xs"
            value={String(top)}
            onChange={(v) => setVisibleLevel(Number(v))}
            data={[...LEVELS.map((l) => ({ value: String(l.index), label: l.name })), { value: '3', label: 'Roof' }]}
          />
          <Text size="xs" c="dimmed">
            Storeys above the chosen one are lifted off so you can look into the rooms.
          </Text>
        </Stack>
      )}

      {mode === 'walk' && (
        <Stack gap={10}>
          <div className="section-title">Walk camera</div>
          <div>
            <Group justify="space-between" mb={4}>
              <Text size="sm">Field of view</Text>
              <Text size="sm" c="dimmed">{Math.round(walkFov)}°</Text>
            </Group>
            <Slider min={40} max={100} step={1} value={walkFov} onChange={(v) => patch({ walkFov: v })} label={null} marks={[{ value: 70 }]} />
          </div>
          <div>
            <Group justify="space-between" mb={4}>
              <Text size="sm">Eye height</Text>
              <Text size="sm" c="dimmed">{Math.round(eyeHeight * 100)} cm</Text>
            </Group>
            <Slider min={0.9} max={2.1} step={0.01} value={eyeHeight} onChange={(v) => patch({ eyeHeight: v })} label={null} marks={[{ value: 1.62 }]} />
          </div>
          <div>
            <Group justify="space-between" mb={4}>
              <Text size="sm">Mouse sensitivity</Text>
              <Text size="sm" c="dimmed">×{lookSpeed.toFixed(1)}</Text>
            </Group>
            <Slider min={0.3} max={2.5} step={0.1} value={lookSpeed} onChange={(v) => patch({ lookSpeed: v })} label={null} marks={[{ value: 1 }]} />
          </div>
          <Text size="xs" c="dimmed">
            A narrow view (50–60°) shows rooms closer to how they feel in person; a wide one fits more in but stretches the edges.
          </Text>
        </Stack>
      )}

      <Stack gap={6}>
        <Group justify="space-between">
          <div className="section-title">Measurements</div>
          <Group gap={6}>
            <Button size="compact-xs" variant={tool === 'measure' ? 'light' : 'default'} leftSection={<IconRuler2 size={13} />} onClick={() => setTool(tool === 'measure' ? 'select' : 'measure')}>
              {tool === 'measure' ? 'Measuring' : 'Measure'}
            </Button>
            {measures.length > 0 && <Button size="compact-xs" variant="default" onClick={clearMeasures}>Clear</Button>}
          </Group>
        </Group>
        {measures.length === 0 ? (
          <Text size="xs" c="dimmed">
            Click two points in the view. Ends catch on corners; hold <Kbd size="xs">Shift</Kbd> to measure square to the walls,{' '}
            <Kbd size="xs">Alt</Kbd> to place a point freely.
          </Text>
        ) : (
          measures.map((m, i) => (
            <div key={m.id} className="room-row" style={{ cursor: 'default' }}>
              <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{formatLength(lengthOf(m.a, m.b))}</span>
              <span className="area" style={{ marginLeft: 0, flex: 1 }}>
                across {formatLength(Math.hypot(m.b[0] - m.a[0], m.b[2] - m.a[2]))} · up {formatLength(Math.abs(m.b[1] - m.a[1]))}
              </span>
              <ActionIcon size="sm" variant="subtle" color="gray" aria-label={`Remove measurement ${i + 1}`} onClick={() => removeMeasure(m.id)}>
                <IconTrash size={13} />
              </ActionIcon>
            </div>
          ))
        )}
      </Stack>

      <Stack gap={6}>
        <div className="section-title">Rooms</div>
        {[...LEVELS].reverse().map((level) => (
          <Stack key={level.id} gap={0}>
            <Text size="xs" fw={600} c="dimmed" mt={4} mb={2}>
              {level.name}
            </Text>
            {LISTED.filter((r) => r.level === level.index).map((room) => (
              <UnstyledButton
                key={room.id}
                className={`room-row${current === room.id ? ' current' : ''}`}
                onClick={() => goToRoom(room.id)}
              >
                <span>
                  {room.name}
                  <span className="room-size">{sizeLabel(room)}</span>
                </span>
                <span className="area">{room.area ? `${room.area.toFixed(2)} m²` : '—'}</span>
                {mode === 'orbit' && (
                  <Tooltip label="Walk here" withArrow openDelay={300}>
                    <ActionIcon
                      component="span"
                      size="sm"
                      variant="subtle"
                      color="gray"
                      aria-label={`Walk in ${room.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        walkTo(...roomAnchor(room), room.level);
                      }}
                    >
                      <IconWalk size={14} />
                    </ActionIcon>
                  </Tooltip>
                )}
              </UnstyledButton>
            ))}
          </Stack>
        ))}
      </Stack>

      <Stack gap={10}>
        <div className="section-title">Rendering</div>
        <SegmentedControl
          fullWidth
          size="xs"
          value={quality}
          onChange={(v) => setQuality(v as QualityId)}
          data={(Object.keys(QUALITY) as QualityId[]).map((id) => ({ value: id, label: QUALITY[id].label }))}
          aria-label="Render quality"
        />
        <Text size="xs" c="dimmed">
          Up to {QUALITY[quality].points + QUALITY[quality].spots} lamps light the room at once (the nearest ones);
          drawing at ×{dpr.toFixed(2)} resolution{fps !== null ? `, ${fps} frames a second when last moving` : ''}.
        </Text>
        <Switch
          label="Lower resolution when it gets slow"
          checked={autoResolution}
          onChange={(e) => patch({ autoResolution: e.currentTarget.checked })}
        />
        <Switch
          label="Screen-space ambient occlusion"
          description="Finer contact shadows, at several times the cost. Off, corners are shaded by baked strips."
          checked={ao}
          onChange={(e) => patch({ ao: e.currentTarget.checked })}
        />
        <Switch label="Shadows" checked={shadows} onChange={(e) => patch({ shadows: e.currentTarget.checked })} />
        <Switch
          label="Neighbouring units (grey volumes)"
          checked={context}
          onChange={(e) => patch({ context: e.currentTarget.checked })}
        />
      </Stack>

      <Stack gap={6}>
        <div className="section-title">Walk controls</div>
        <Text size="xs" c="dimmed" lh={1.9}>
          <Kbd size="xs">W</Kbd> <Kbd size="xs">A</Kbd> <Kbd size="xs">S</Kbd> <Kbd size="xs">D</Kbd> move ·{' '}
          <Kbd size="xs">Shift</Kbd> run · mouse to look
          <br />
          Click a surface to select it · <Kbd size="xs">Q</Kbd> <Kbd size="xs">E</Kbd> change its material
          <br />
          <Kbd size="xs">L</Kbd> room light · <Kbd size="xs">Esc</Kbd> free the mouse
        </Text>
      </Stack>
    </Stack>
  );
}
