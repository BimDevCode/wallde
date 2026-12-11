import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';
import './app.css';
import { App } from './App';
import { openProjectLayout } from './state/project';
import { theme } from './theme';

// The project's layout file, if it has one, is in place before the first frame is drawn.
void openProjectLayout().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <MantineProvider theme={theme} forceColorScheme="dark">
        <App />
      </MantineProvider>
    </StrictMode>,
  );
});
