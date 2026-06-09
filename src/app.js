let contractABI;
let web3;
let votingContract;
let currentAccount;

// Manually set your deployed contract address here
const CONTRACT_ADDRESS = "0xfD8b751F1a7C4ab8B835Eb3F0d62edA9e4Cc1D2B";

async function loadABI() {
    try {
        let response;
        try {
            response = await fetch("Voting.json");
            if (!response.ok) throw new Error("Not found");
        } catch {
            response = await fetch("../build/contracts/Voting.json");
        }
        contractABI = await response.json();
    } catch (err) {
        console.error("Failed to load ABI:", err);
        alert("Could not load contract ABI. Check console for details.");
    }
}

async function connectMetaMask() {
    if (typeof window.ethereum !== "undefined") {
        try {
            await window.ethereum.request({
                method: "eth_requestAccounts"
            });

            web3 = new Web3(window.ethereum);

            const accounts = await web3.eth.getAccounts();
            currentAccount = accounts[0];

            if (!contractABI) {
                await loadABI();
            }

            console.log("Using contract address:", CONTRACT_ADDRESS);

            // Verify contract exists at the specified address
            try {
                const code = await web3.eth.getCode(CONTRACT_ADDRESS);

                if (code === "0x" || code === "0x0") {
                    alert(
                        `No contract found at ${CONTRACT_ADDRESS}\n\n` +
                        "Please verify:\n" +
                        "1. Ganache is running\n" +
                        "2. Contract is deployed\n" +
                        "3. Address is correct"
                    );
                    return;
                }

                console.log("Contract code found.");
            } catch (codeErr) {
                console.error("Failed to access contract:", codeErr);
                alert("Cannot connect to blockchain node.");
                return;
            }

            document.getElementById("account").innerText =
                `Connected: ${currentAccount.substring(0, 6)}...${currentAccount.substring(currentAccount.length - 4)}`;

            document.getElementById("statusBar").classList.add("connected");

            const connectBtn = document.getElementById("connectButton");
            connectBtn.innerText = "Connected";
            connectBtn.style.opacity = "0.7";
            connectBtn.disabled = true;

            votingContract = new web3.eth.Contract(
                contractABI.abi,
                CONTRACT_ADDRESS
            );

            loadCandidates(votingContract, currentAccount);

        } catch (err) {
            console.error("Failed to connect MetaMask:", err);
            alert("Connection failed. Check console for details.");
        }
    } else {
        alert("MetaMask not detected! Please install it.");
    }
}

async function loadCandidates(contract, account) {
    try {
        const count = await contract.methods.candidatesCount().call();
        console.log("Candidates count:", count);

        const list = document.getElementById("candidates");
        list.innerHTML = "";

        if (parseInt(count) === 0) {
            list.innerHTML =
                '<li class="empty-state">No candidates proposed yet.</li>';
            return;
        }

        for (let i = 1; i <= count; i++) {
            const candidate = await contract.methods.candidates(i).call();

            console.log("Candidate", i, "raw data:", candidate);

            const li = document.createElement("li");
            li.className = "candidate-card";

            const infoSpan = document.createElement("span");
            infoSpan.className = "candidate-info";

            const candidateName =
                candidate.name || candidate[1] || candidate["1"];

            const candidateVotes =
                candidate.voteCount || candidate[2] || candidate["2"];

            infoSpan.innerText =
                `${candidateName} (${candidateVotes} votes)`;

            const button = document.createElement("button");
            button.className = "vote-btn";
            button.innerText = "Vote";
            button.onclick = () => vote(contract, account, i);

            li.appendChild(infoSpan);
            li.appendChild(button);
            list.appendChild(li);
        }

    } catch (err) {
        console.error("Error loading candidates:", err);
        alert(
            "Failed to load candidates. Make sure the contract is deployed."
        );
    }
}

async function vote(contract, account, candidateId) {
    try {
        await contract.methods.vote(candidateId).send({
            from: account
        });

        alert("Vote successfully cast!");
        loadCandidates(contract, account);

    } catch (err) {
        console.error("Error casting vote:", err);
        alert("Transaction failed or you may have already voted.");
    }
}

async function addCandidate() {
    if (!votingContract || !currentAccount) {
        alert("Please connect MetaMask first!");
        return;
    }

    const nameInput = document.getElementById("candidateInput");
    const name = nameInput.value.trim();

    if (!name) {
        alert("Candidate name cannot be empty!");
        return;
    }

    try {
        await votingContract.methods.addCandidate(name).send({
            from: currentAccount
        });

        alert(`Candidate "${name}" successfully added!`);

        nameInput.value = "";

        loadCandidates(votingContract, currentAccount);

    } catch (err) {
        console.error("Error adding candidate:", err);
        alert("Transaction failed to add candidate.");
    }
}