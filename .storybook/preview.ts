import type {
  AstroRenderer,
  ProjectAnnotations,
} from '@storybook-astro/framework';
import '../src/styles/global.css';
import StoryFrame from './StoryFrame.astro';

const preview = {
  tags: ['autodocs'],
  decorators: [() => ({ component: StoryFrame })],
  parameters: {
    layout: 'padded',
    docs: { story: { inline: false } },
    a11y: {
      test: 'error',
      options: {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
        },
      },
    },
  },
} satisfies ProjectAnnotations<AstroRenderer>;

export default preview;
