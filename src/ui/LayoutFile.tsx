import { useMemo, useRef, useState } from 'react';
import { Alert, Button, FileButton, Group, Stack, Text } from '@mantine/core';
import { IconArrowBackUp, IconCheck, IconDeviceFloppy, IconDownload, IconUpload } from '@tabler/icons-react';
import { downloadText } from '../export/download';
import { LAYOUT_FILE, parseLayout } from '../state/layout.ts';
import { CAN_SAVE_TO_PROJECT, loadLayout, revertToProject, saveToProject } from '../state/project';
import { currentLayoutText, layoutText, useStore } from '../state/store';

/** Something that would replace what is on screen, waiting for a yes. */
type Pending = { from: 'file'; name: string; text: string; holds: string } | { from: 'project' };
/** `about` is the layout the message was written for; once the layout moves on, the message is stale. */
type Note = { tone: 'ok' | 'error'; text: string; about: string };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Saving the arrangement to a file that can be committed with the project, and reading one back. */
export function LayoutFile() {
  const furniture = useStore((s) => s.furniture);
  const lamps = useStore((s) => s.lamps);
  const assignments = useStore((s) => s.assignments);
  const products = useStore((s) => s.products);
  const sun = useStore((s) => s.sun);
  const ambient = useStore((s) => s.ambient);
  const exposure = useStore((s) => s.exposure);
  const project = useStore((s) => s.projectLayout);
  const mine = useMemo(
    () => layoutText({ furniture, lamps, assignments, products, sun, ambient, exposure }),
    [furniture, lamps, assignments, products, sun, ambient, exposure],
  );
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const resetPicker = useRef<() => void>(null);

  const attempt = async (work: () => Promise<void> | void, done: string) => {
    setBusy(true);
    setNote(null);
    try {
      await work();
      setNote({ tone: 'ok', text: done, about: currentLayoutText() });
    } catch (e) {
      setNote({ tone: 'error', text: e instanceof Error ? e.message : String(e), about: currentLayoutText() });
    } finally {
      setBusy(false);
    }
  };

  const pick = async (file: File | null) => {
    resetPicker.current?.();
    if (!file) return;
    if (file.size > 2_000_000) {
      setNote({ tone: 'error', text: 'That file is too large to be a layout.', about: mine.text });
      return;
    }
    const text = await file.text();
    try {
      // Checked before asking, so that a file that is not a layout never gets as far as the question.
      const layout = parseLayout(text);
      const holds = `${plural(layout.furniture.length, 'furniture piece', 'furniture pieces')} and ${plural(layout.lamps.length, 'light', 'lights')}`;
      setNote(null);
      setPending({ from: 'file', name: file.name, text, holds });
    } catch (e) {
      setPending(null);
      setNote({ tone: 'error', text: e instanceof Error ? e.message : String(e), about: mine.text });
    }
  };

  const replace = () => {
    const p = pending;
    setPending(null);
    if (!p) return;
    if (p.from === 'project') void attempt(revertToProject, `Back to what ${LAYOUT_FILE} holds.`);
    else void attempt(() => loadLayout(p.text), `Showing ${p.name}.${CAN_SAVE_TO_PROJECT ? ' Save to project to keep it there.' : ''}`);
  };

  return (
    <Stack gap={8}>
      <div className="section-title">Layout file</div>
      {CAN_SAVE_TO_PROJECT && (
        <Button
          leftSection={<IconDeviceFloppy size={16} />}
          loading={busy}
          disabled={project === mine.text}
          onClick={() => void attempt(saveToProject, `Saved to ${LAYOUT_FILE} in the project folder. Commit that file to keep it.`)}
        >
          Save to project
        </Button>
      )}
      <Group grow gap={8}>
        <Button variant="default" leftSection={<IconDownload size={16} />} onClick={() => downloadText(mine.text, LAYOUT_FILE, 'application/json')}>
          Download
        </Button>
        <FileButton resetRef={resetPicker} onChange={(file) => void pick(file)} accept="application/json,.json">
          {(props) => (
            <Button variant="default" leftSection={<IconUpload size={16} />} {...props}>
              Load file…
            </Button>
          )}
        </FileButton>
      </Group>
      <Text size="sm" c="dimmed">
        Your {plural(furniture.length, 'furniture piece', 'furniture pieces')}
        {mine.finishes > 0 ? ', ' : ' and '}
        {plural(lamps.length, 'light', 'lights')}
        {mine.finishes > 0 && ` and ${plural(mine.finishes, 'restyled surface', 'restyled surfaces')}`} as one file. The app opens with
        the project’s {LAYOUT_FILE},
        so committing that file keeps the arrangement with the project.
        {!CAN_SAVE_TO_PROJECT && ' Download it into the project folder, or run the app with npm run dev to save it there directly.'}
      </Text>

      {pending ? (
        <Alert color="yellow" variant="light" p="xs">
          <Text size="xs" mb={6}>
            Replace what you have now with {pending.from === 'project' ? LAYOUT_FILE : `${pending.name} (${pending.holds})`}? The
            furniture, lights and finishes on screen will be gone.
          </Text>
          <Group gap={6}>
            <Button size="compact-xs" color="yellow" onClick={replace}>Replace</Button>
            <Button size="compact-xs" variant="default" onClick={() => setPending(null)}>Keep mine</Button>
          </Group>
        </Alert>
      ) : project === null ? (
        <Text size="xs" c="dimmed">The project has no {LAYOUT_FILE} yet, so the flat opens with the sample layout.</Text>
      ) : project === mine.text ? (
        <Group gap={6} wrap="nowrap" c="dimmed">
          <IconCheck size={14} />
          <Text size="xs">{LAYOUT_FILE} holds exactly what you see.</Text>
        </Group>
      ) : (
        <Stack gap={4} align="flex-start">
          <Text size="xs" c="yellow.4">What you see is not what {LAYOUT_FILE} holds.</Text>
          <Button size="compact-xs" variant="default" leftSection={<IconArrowBackUp size={14} />} onClick={() => setPending({ from: 'project' })}>
            Go back to the file
          </Button>
        </Stack>
      )}
      {mine.uploads > 0 && (
        <Text size="xs" c="dimmed">
          {plural(mine.uploads, 'surface uses', 'surfaces use')} an image you uploaded. A layout file cannot carry it, so{' '}
          {mine.uploads === 1 ? 'that surface is' : 'those surfaces are'} saved with the finish {mine.uploads === 1 ? 'it' : 'they'} came with.
        </Text>
      )}
      {note && (note.tone === 'error' || note.about === mine.text) && (
        <Alert color={note.tone === 'ok' ? 'green' : 'red'} variant="light" p="xs">
          <Text size="xs">{note.text}</Text>
        </Alert>
      )}
    </Stack>
  );
}
