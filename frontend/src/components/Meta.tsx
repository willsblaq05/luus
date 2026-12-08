interface MetaProps {
  title: string;
  description?: string;
}

/** Sets the document title and meta description per page. */
export default function Meta({ title, description }: MetaProps) {
  document.title = title;

  if (description) {
    let tag = document.querySelector('meta[name="description"]');
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute("name", "description");
      document.head.appendChild(tag);
    }
    tag.setAttribute("content", description);
  }

  return null;
}
