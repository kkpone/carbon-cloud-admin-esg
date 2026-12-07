export {};

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/ban-types
    __REDUX_DEVTOOLS_EXTENSION__: Function;
  }
}
declare module '*.scss' {
  const content: { [className: string]: string };
  export = content;
}
