// Stand-in for the engine's optional worker (dist/field-worker.js, ~140KB, not vendored).
// field.js lazy-imports it and treats a null default as "no worker", drawing on the page instead,
// which is what the site has always done. shortcut: vendor the real file if drawing ever janks the page.
export default null;
