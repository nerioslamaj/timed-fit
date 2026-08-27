# @timed-fit/tsconfig

Shared base TypeScript configs for the monorepo. This package is **configuration only**. Other apps and packages extend these configs.

## How to use

In any app or package `tsconfig.json`:

```json
{
  "extends": "@timed-fit/tsconfig/base.json"
}
```

Or from the repo root:

```json
{
  "extends": "../../tsconfig.base.json"
}
```

### Available configs

| File | Use case |
|------|----------|
| `base.json` | Generic base (extends root `tsconfig.base.json`) |
| `node.json` | Node.js apps (e.g. GraphQL server) |
| `react-native.json` | React Native / Expo apps |
