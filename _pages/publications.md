---
layout: page
permalink: /research/
title: Research
description: Current research projects
nav: true
nav_order: 2
---

<p class="page-lead">I am currently working on two projects:</p>

<div class="research-list">
  <section class="research-entry">
    <h2 id="finite-element-discretization-of-yangmills-connections-on-non-trivial-bundles">
      Finite element discretization of Yang–Mills connections on non-trivial bundles
    </h2>
    <p>
      This project develops finite element methods for Yang-Mills connections on principal bundles. The discretization is based on local connection forms and uses discontinuous finite elements, with compatibility conditions imposed across edges. In the abelian case this leads to a linear saddle-point finite element problem, and the method is tested on the Hopf fibration as a model non-trivial bundle. This is joint work with my supervisors Geir Bogfjellmo and Charles Curry. A preprint, "<a href="https://arxiv.org/abs/2608.02108">Finite element discretization of Yang–Mills connections</a>", is available on arXiv.
    </p>
    <p class="entry-meta">
      <a href="https://arxiv.org/abs/2608.02108" target="_blank" rel="noopener noreferrer">arXiv:2608.02108</a>
      <span class="meta-sep" aria-hidden="true">·</span>
      <span>With Geir Bogfjellmo and Charles Curry</span>
    </p>
  </section>

  <section class="research-entry">
    <h2 id="zeitlin-model-with-boundary-conditions">
      Zeitlin model with boundary conditions
    </h2>
    <p>
      Together with Klas Modin, I study a Zeitlin-type finite-dimensional model for the two-dimensional Euler equations with boundary constraints. The idea is to represent domain boundaries through level-set constraints for the stream function, avoiding a direct restriction of the continuous problem to the boundary. The resulting model gives a structure-preserving way to approximate Euler dynamics on domains with boundaries, and is implemented with the Quflow library.
    </p>
    <p class="entry-meta">
      <a href="https://github.com/andrmykl/quflow" target="_blank" rel="noopener noreferrer">github.com/andrmykl/quflow</a>
      <span class="meta-sep" aria-hidden="true">·</span>
      <span>With Klas Modin</span>
    </p>
  </section>
</div>
