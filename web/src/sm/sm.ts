/* The prototype's shared namespace. Logic modules attach to it; React reads it through useSM(). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SM: any = {};
SM.css = () => {}; // prototype injected CSS strings; the React app styles with Tailwind instead
