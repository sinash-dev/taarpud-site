/** Title and text as a hairline table on white, the heading beside it. */
export function Table({ id, headingId, heading, items }: { id: string; headingId: string; heading: string; items: { title: string; body: string }[] }) {
  return (
    <section className="bp-table" id={id} data-tone="white" aria-labelledby={headingId}>
      <div className="bp-wrap bp-aside">
        <h2 id={headingId} className="bp-h2">{heading}</h2>
        <table className="bp-tbl">
          <tbody>
            {items.map((d) => (
              <tr key={d.title}>
                <th scope="row">{d.title}</th>
                <td>{d.body}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
