# Troubleshooting Guide

## Error: "Parameter decoding error: Returned values aren't valid"

This error means the smart contract cannot be reached or doesn't exist at the expected address.

### Solution Steps:

1. **Start Ganache**
   - Open Ganache application
   - Make sure it's running on port 8545
   - Verify it shows "RPC SERVER" as http://127.0.0.1:8545

2. **Redeploy the contract**
   ```cmd
   truffle migrate --reset
   ```
   This will:
   - Compile your contract
   - Deploy it to Ganache
   - Update the build/contracts/Voting.json with the new address

3. **Configure MetaMask**
   - Click MetaMask extension
   - Click the network dropdown (top middle)
   - Select "Localhost 8545" or add it:
     - Network Name: Ganache Local
     - RPC URL: http://127.0.0.1:8545
     - Chain ID: 1337
     - Currency Symbol: ETH

4. **Import Ganache Account to MetaMask**
   - In Ganache, click the key icon next to an account
   - Copy the private key
   - In MetaMask: Menu → Import Account → Paste private key

5. **Refresh your browser**
   - Press F5 or Ctrl+R
   - Click "Connect MetaMask"
   - Check browser console (F12) for diagnostic messages

### Expected Console Output:
```
Chain ID: 1337 | Network ID: 1337
Available networks in ABI: ["1337"]
Contract address: 0x...
Contract code length: 5026 (or similar number > 100)
Candidates count: 3
```

### Still having issues?

Check the browser console (F12) for the exact error messages. The diagnostic messages will tell you:
- What network you're connected to
- If the contract exists at the address
- If Ganache is reachable
