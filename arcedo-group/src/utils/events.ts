/** Tiny cross-section event bus: navigation can select a company or solution in its section. */
export const COMPANY_EVT = 'arcedo:company';
export const SOLUTION_EVT = 'arcedo:solution';
export const selectCompany = (id: string) => window.dispatchEvent(new CustomEvent(COMPANY_EVT, { detail: id }));
export const selectSolution = (id: string) => window.dispatchEvent(new CustomEvent(SOLUTION_EVT, { detail: id }));
export function onEvt(name: string, fn: (id: string) => void) {
  const h = (e: Event) => fn((e as CustomEvent<string>).detail);
  window.addEventListener(name, h);
  return () => window.removeEventListener(name, h);
}
