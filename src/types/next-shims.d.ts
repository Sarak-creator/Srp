declare module 'next' {
  export type Metadata = any;
  export type Viewport = any;
  const next: any;
  export default next;
}

declare module 'next/dist/lib/metadata/types/metadata-interface.js' {
  export type ResolvingMetadata = any;
  export type ResolvingViewport = any;
  export type Metadata = any;
  export type Viewport = any;
}

declare module 'next/server' {
  export class NextResponse {
    static json(body: any, init?: { status?: number; headers?: any }): any;
  }
  export type NextRequest = any;
}

declare module 'next/server.js' {
  export class NextResponse {
    static json(body: any, init?: { status?: number; headers?: any }): any;
  }
  export type NextRequest = any;
}

declare module 'next/navigation' {
  export function useRouter(): {
    push(href: string, options?: any): void;
    replace(href: string, options?: any): void;
    refresh(): void;
    back(): void;
    forward(): void;
    prefetch(href: string, options?: any): void;
  };
  export function usePathname(): string;
  export function useSearchParams(): any;
  export function useParams(): any;
  export function redirect(url: string): never;
}

declare module 'next/navigation.js' {
  export function useRouter(): any;
  export function usePathname(): string;
  export function useSearchParams(): any;
  export function useParams(): any;
  export function redirect(url: string): never;
}


