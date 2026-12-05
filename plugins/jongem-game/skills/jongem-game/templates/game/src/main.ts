import { mountGame } from './shell.ts';
import './style.css';
import { createPlay } from './game.ts';

const play = createPlay();

mountGame({
  slug: '__SLUG__',
  title: '__TITLE__',
  howTo: 'Tap the spark three times.',
  board: 'score',
  game: play.hooks,
  state: () => play.state(),
});
