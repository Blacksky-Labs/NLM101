# Contributing to SlimeHive

Thanks for your interest in contributing to SlimeHive.

## Development Setup

```bash
git clone https://github.com/BlackSkyLabs/SlimeHive-Web.git
cd SlimeHive-Web
npm install
npm run dev
```

Dev server runs at **http://localhost:3000/slimeHive/**

## Making Changes

1. Fork the repo and create a branch from `master`.
2. Make your changes.
3. Run `npm run build` to verify the project compiles.
4. Test in the browser — open the dev server, run a simulation, check the console for errors.
5. Open a pull request with a clear description of what you changed and why.

## Code Style

- **TypeScript** with strict mode enabled.
- **React functional components** with hooks.
- **No CSS framework** — inline styles and minimal global CSS.
- **No state management library** — React state and props.
- Keep dependencies minimal. If you can do it with vanilla TypeScript, do it with vanilla TypeScript.

## Project Structure

- `src/simulation/` — simulation engine, behaviors, config types. This is the core logic.
- `src/ui/` — React components. Keep them focused and avoid prop drilling where possible.
- `src/renderer/` — Canvas 2D drawing. Performance matters here.
- `src/storage/` — IndexedDB wrapper.
- `src/multiplayer/` — WebSocket client and protocol.
- `server/` — WebSocket relay server.

See [info.md](info.md) for the full architecture reference.

## What to Work On

- Check open issues for bugs and feature requests.
- New behavior modes are always welcome.
- Performance improvements to the renderer or simulation engine.
- Accessibility improvements.
- Better mobile experience.

## Reporting Issues

Open an issue with:
- What you expected to happen.
- What actually happened.
- Browser and OS.
- Steps to reproduce.

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
