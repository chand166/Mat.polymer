---
language:
- en
tags:
- chemistry
- polymer-informatics
- materials-science
- molecular-generation
---

# Mat.polymer

English research interface for polymer property prediction and molecular design.

[Research workspace](https://matpoly.szpumic.cn/) · [Client source](https://github.com/chand166/Mat.polymer)

This repository contains the browser client and model notes. Inference runs on the operator's server. Opening the HTML alone does not start a prediction service.

## Tasks

* **Pair prediction** estimates glass transition temperature in °C and optical cutoff wavelength in nm for a diamine and a dianhydride. The estimators use different representations of the same input pair.
* **Partner screen** varies the dianhydride while holding the diamine fixed. Both thresholds must be met by the same pair.
* **Monomer design** samples a recurrent SMILES model, filters candidate diamines and compares five dianhydrides.
* **PolyTAO-LoRA** conditions generation on a temperature and descriptors of a user-specified seed. A requested temperature is a design objective. The fitted predictor can return a different value.
* **3RU prediction** uses an explicitly connected repeat unit and a short local trajectory. Predictions are computational estimates for supported linear polymers.
* **Research assistant** provides English explanations using local language inference. It does not validate experiments.

## Example

In the 3RU panel enter `*CCO*` and choose **Run analysis**. The two stars specify chain attachment sites. For the pair predictor the two SMILES fields contain separate monomer structures. Only submit information you are authorised to share.

## Scope and access

The browser reads only the results of the current request. The research service is capacity limited. Do not use estimates to certify a material or infer synthetic feasibility, originality or experimental performance. Generated structures require expert review. The public release excludes training records, private libraries, fitted weights, inference code, user sessions and server configuration. No third-party key is required by the browser client.

## Paper resources

[Repeat-unit examples and the sampling schedule](paper/README.md) include a local RDKit input check.
