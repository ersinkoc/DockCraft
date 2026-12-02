// CommonJS consumer check against the installed package archive.
const assert = require('node:assert/strict');
const { dockcraft, listPresets, PresetNotFoundError } = require('@oxog/dockcraft');

assert.ok(listPresets().includes('express-postgres'));

dockcraft({ name: 'cjs-app', services: { mongo: {} } }, { dryRun: true })
  .then((result) => {
    assert.match(
      result.files.get('.env.example'),
      /MONGO_URL=mongodb:\/\/mongo:mongo@mongo:27017\/cjs-app\?authSource=admin/
    );
    return dockcraft({ name: 'cjs-app', preset: 'nope' }, { dryRun: true }).then(
      () => assert.fail('expected PresetNotFoundError'),
      (err) => assert.ok(err instanceof PresetNotFoundError)
    );
  })
  .then(() => console.log('smoke.cjs ok'))
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
