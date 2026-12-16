---
language:
- en
tags:
- chemistry
- polymer-informatics
- materials-science
---

# Mat.polymer | Repeat-unit examples

[Research workspace](https://matpoly.szpumic.cn/) · [Project on GitHub](https://github.com/chand166/Mat.polymer)

The three entries in `smiles.csv` illustrate linear repeat units of poly(ethylene oxide), polystyrene and poly(methyl methacrylate), in that order. Each asterisk denotes a chain attachment site. These textbook examples contain no property labels.

Run `python check_smiles.py` with Python 3 and RDKit installed to check connectivity and the two terminal attachment sites. The check runs locally. It does not predict properties or establish synthetic feasibility.

The sampling schedule in `parameters.json` refers to a short trimer trajectory. Ten frames span 60–150 fs at intervals of 10 fs. This schedule alone does not specify a simulation or a trained model.

The research service hosts inference. This release contains no fitted model, training set, or credentials.

[RDKit](https://www.rdkit.org/) provides molecular graph parsing.
