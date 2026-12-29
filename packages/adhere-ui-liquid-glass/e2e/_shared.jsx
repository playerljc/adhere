import React from 'react';

export function Example({ title, description, children, column = false, plain = false }) {
  return (
    <section className="lg-example">
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      <div className="lg-stage" data-column={column} data-plain={plain}>
        {children}
      </div>
    </section>
  );
}
