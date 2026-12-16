import csv
from pathlib import Path
from rdkit import Chem

def valid_repeat(text):
    mol = Chem.MolFromSmiles(text)
    if mol is None or len(Chem.GetMolFrags(mol)) != 1:
        return False
    ends = [a for a in mol.GetAtoms() if a.GetAtomicNum() == 0]
    return len(ends) == 2 and all(
        a.GetDegree() == 1 and a.GetNeighbors()[0].GetAtomicNum() > 0
        and a.GetBonds()[0].GetBondType() == Chem.BondType.SINGLE for a in ends
    )

def main():
    with Path(__file__).with_name("smiles.csv").open(encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    if not rows or not all(valid_repeat(r["smiles"]) for r in rows):
        raise SystemExit("Check the repeat units.")
    print(f"Valid repeat-unit examples: {len(rows)}")

if __name__ == "__main__":
    main()
