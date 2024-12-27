// För vanliga CSS-filer
declare module '*.css' {
    const content: string;
    export default content;
  }
  
  // För CSS-moduler
  declare module '*..css' {
    const classes: { [key: string]: string };
    export default classes;
  }
  