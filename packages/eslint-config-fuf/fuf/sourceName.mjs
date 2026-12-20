import { isAbsolute, relative } from 'node:path';

const eitherCase = /^[a-zA-Z][a-zA-Z0-9]*$/u;
const camelCase = /^[a-z][a-zA-Z0-9]*$/u;
const pascalCase = /^[A-Z][a-zA-Z0-9]*$/u;

// Tests can use JSX to exercise a hook, or plain TS to exercise a component.
const validName = (file) => {
  const stem = file.replace(/\.(?:[cm]?ts|tsx)$/u, '');
  if (/\.(?:test|spec)$/u.test(stem)) {
    return eitherCase.test(stem.replace(/(?:\.smoke)?\.(?:test|spec)$/u, ''));
  }
  if (file.endsWith('.tsx')) {
    return pascalCase.test(stem);
  }
  return camelCase.test(stem.replace(/\.d$/u, ''));
};

export default {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      file: 'Use PascalCase for components and camelCase for other TypeScript files: {{name}}.',
      folder: 'Use camelCase or PascalCase for the source folder {{name}}.',
    },
  },
  create(context) {
    return {
      Program(node) {
        // Ignore any src directory above the project, but keep nested ones.
        const path = isAbsolute(context.filename)
          ? relative(context.cwd, context.filename)
          : context.filename;
        const parts = path.split(/[\\/]/u);
        const file = parts.pop();
        const root = parts.indexOf('src');
        if (root < 0) {
          return;
        }
        const folders = parts.slice(root + 1);
        if (!folders.length && (file === 'main.tsx' || file === 'router.tsx')) {
          return;
        }
        folders.forEach((name) => {
          if (!eitherCase.test(name)) {
            context.report({ node, messageId: 'folder', data: { name } });
          }
        });
        if (!validName(file)) {
          context.report({ node, messageId: 'file', data: { name: file } });
        }
      },
    };
  },
};
