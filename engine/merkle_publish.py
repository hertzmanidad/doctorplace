import hashlib

def leaf_hash(id_, text, proof_json):
    h = hashlib.sha256()
    h.update(id_.encode())
    h.update(b"|")
    h.update(text.encode())
    h.update(b"|")
    h.update(proof_json.encode())
    return h.hexdigest()

def node_hash(left, right):
    return hashlib.sha256((left + right).encode()).hexdigest()

def build_tree(leaves):
    if not leaves:
        return {"root": "0" * 64, "levels": []}
    levels = [list(leaves)]
    current = list(leaves)
    while len(current) > 1:
        nxt = []
        for i in range(0, len(current), 2):
            if i + 1 < len(current):
                nxt.append(node_hash(current[i], current[i + 1]))
            else:
                nxt.append(node_hash(current[i], current[i]))
        levels.append(nxt)
        current = nxt
    return {"root": current[0], "levels": levels}

def proof_for(tree, index):
    proof = []
    idx = index
    for level in tree["levels"][:-1]:
        if idx % 2 == 0:
            if idx + 1 < len(level):
                proof.append({"side": "right", "hash": level[idx + 1]})
            else:
                proof.append({"side": "self", "hash": level[idx]})
        else:
            proof.append({"side": "left", "hash": level[idx - 1]})
        idx //= 2
    return proof

def verify_proof(leaf, proof, root):
    current = leaf
    for step in proof:
        h = step["hash"]
        side = step["side"]
        if side == "right":
            current = node_hash(current, h)
        elif side == "left":
            current = node_hash(h, current)
        elif side == "self":
            current = node_hash(current, current)
        else:
            return False
    return current == root
