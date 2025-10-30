import { ethers } from 'ethers';

const ABI = [
  'function roundId() view returns (uint256)',
  'function ticketPrice() view returns (uint256)',
  'function commitDeadline() view returns (uint256)',
  'function revealDeadline() view returns (uint256)',
  'function winner() view returns (address)',
  'function pot() view returns (uint256)',
  'function buyTicket(bytes32 ticketId, bytes32 ticketCommit) payable',
  'function reveal(bytes32 ticketId, bytes32 secret, uint256 number)',
  'function drawWinner(bytes32 entropy)',
  'function claimPrize()',
  'function getTicketCount() view returns (uint256)'
];

const CONTRACT_ADDRESS = (import.meta as any).env?.VITE_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';

export class LotteryService {
  private provider: ethers.BrowserProvider | null = null;
  private signer: ethers.Signer | null = null;
  private contract: ethers.Contract | null = null;

  async init() {
    if (!window.ethereum) throw new Error('MetaMask not found');
    this.provider = new ethers.BrowserProvider(window.ethereum as any);
    this.signer = await this.provider.getSigner();
    this.contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, this.signer);
  }

  async getState() {
    if (!this.contract) await this.init();
    const [roundId, price, commitDl, revealDl, winner, pot] = await Promise.all([
      this.contract!.roundId(),
      this.contract!.ticketPrice(),
      this.contract!.commitDeadline(),
      this.contract!.revealDeadline(),
      this.contract!.winner(),
      this.contract!.pot(),
    ]);
    return {
      roundId: Number(roundId),
      ticketPriceWei: price.toString(),
      ticketPrice: ethers.formatEther(price),
      commitDeadline: Number(commitDl),
      revealDeadline: Number(revealDl),
      winner,
      potWei: pot.toString(),
      pot: ethers.formatEther(pot),
    };
  }

  // helpers
  async computeCommit(address: string, secret: string, number: number) {
    const ticketId = ethers.keccak256(ethers.AbiCoder.defaultAbiCoder().encode(['address','bytes32','uint256'], [address, ethers.id(secret), number]));
    const commit = ticketId; // placeholder same hash
    return { ticketId, commit };
  }

  async buyTicket(ticketId: string, commit: string, valueEth: string) {
    if (!this.contract) await this.init();
    const tx = await this.contract!.buyTicket(ticketId, commit, { value: ethers.parseEther(valueEth) });
    return await tx.wait();
  }

  async reveal(ticketId: string, secret: string, number: number) {
    if (!this.contract) await this.init();
    const secretHash = ethers.id(secret);
    const tx = await this.contract!.reveal(ticketId, secretHash, number);
    return await tx.wait();
  }

  async drawWinner(entropy: string) {
    if (!this.contract) await this.init();
    const ent = ethers.id(entropy);
    const tx = await this.contract!.drawWinner(ent);
    return await tx.wait();
  }

  async claimPrize() {
    if (!this.contract) await this.init();
    const tx = await this.contract!.claimPrize();
    return await tx.wait();
  }
}

export const lotteryService = new LotteryService();


