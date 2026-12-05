let sequence = 0;
export function send(method, params = {}, consoleOnlyParams = null) {
  const message = { id: `idel_${++sequence}`, method, params };
  const consoleMessage = consoleOnlyParams ? { ...message, params: { ...params, ...consoleOnlyParams } } : message;
  console.log('IDEL:' + JSON.stringify(consoleMessage));
  window.dispatchEvent(new CustomEvent('idel-command', { detail: message }));
}
export function log(msg) {
  console.log('IDEL:DEBUG ' + msg);
}
export function sendEnvironmentCommand(command) {
  if (typeof window.ue?.yes?.command === 'function') {
    window.ue.yes.command(JSON.stringify(command));
  } else {
    console.log('yes →', command);
  }
}
