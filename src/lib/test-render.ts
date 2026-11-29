import { prerender } from "react-dom/static";

export const renderToDocument = async (element: React.ReactNode): Promise<Document> => {
  const { prelude } = await prerender(element);
  return new DOMParser().parseFromString(await new Response(prelude).text(), "text/html");
};
