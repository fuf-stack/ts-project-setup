import base from '@fuf-stack/eslint-config-fuf/base';
import jsdocStrict from '@fuf-stack/eslint-config-fuf/jsdoc-strict';
import structure from '@fuf-stack/eslint-config-fuf/structure';
import vitest from '@fuf-stack/eslint-config-fuf/vitest';

export default [...base, ...jsdocStrict, ...vitest, ...structure];
