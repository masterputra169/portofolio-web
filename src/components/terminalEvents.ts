/** Opening the terminal is an event, so buttons can ask for it without loading the terminal's code. */
export const TERMINAL_EVENT = 'mp:terminal'
export const openTerminal = () => window.dispatchEvent(new CustomEvent(TERMINAL_EVENT))
