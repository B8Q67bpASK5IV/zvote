// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title FHELottery (skeleton)
/// @notice Placeholder contract for a privacy-preserving lottery. FHE integrations will be added later.
contract FHELottery is Ownable, ReentrancyGuard {
    struct TicketCommit {
        // Placeholder for encrypted ticket (would be bytes32 or FHE type)
        bytes32 commit;
        address buyer;
        uint256 blockNumber;
    }

    // round state
    uint256 public roundId;
    uint256 public ticketPrice;
    uint256 public commitDeadline; // timestamp
    uint256 public revealDeadline; // timestamp
    address public winner;
    bool public drawn;

    mapping(bytes32 => TicketCommit) public tickets; // key: ticketId
    bytes32[] public ticketIds;
    mapping(address => bool) public revealed;
    uint256 public pot; // total ether collected

    event RoundStarted(uint256 indexed roundId, uint256 commitDeadline, uint256 revealDeadline, uint256 ticketPrice);
    event TicketPurchased(address indexed buyer, bytes32 indexed ticketId, uint256 price);
    event TicketRevealed(address indexed buyer, bytes32 indexed ticketId, uint256 number);
    event Drawn(uint256 indexed roundId, address indexed winner, uint256 pot);
    event PrizeClaimed(address indexed winner, uint256 amount);

    constructor() Ownable(msg.sender) {
        // default placeholders; owner must startRound
        ticketPrice = 0.01 ether;
    }

    function startRound(uint256 commitDuration, uint256 revealDuration, uint256 priceWei) external onlyOwner {
        require(block.timestamp >= revealDeadline || revealDeadline == 0 || drawn, "prev round active");
        roundId += 1;
        ticketPrice = priceWei;
        commitDeadline = block.timestamp + commitDuration;
        revealDeadline = commitDeadline + revealDuration;
        winner = address(0);
        drawn = false;

        // reset storage arrays for new round
        delete ticketIds;
        // tickets/revealed mappings will be overwritten lazily per new ids/addresses
        pot = 0;
        emit RoundStarted(roundId, commitDeadline, revealDeadline, ticketPrice);
    }

    function buyTicket(bytes32 ticketId, bytes32 ticketCommit) external payable {
        require(block.timestamp < commitDeadline, "commit phase over");
        require(msg.value == ticketPrice, "incorrect price");
        require(tickets[ticketId].buyer == address(0), "ticket exists");

        tickets[ticketId] = TicketCommit({
            commit: ticketCommit,
            buyer: msg.sender,
            blockNumber: block.number
        });
        ticketIds.push(ticketId);
        pot += msg.value;
        emit TicketPurchased(msg.sender, ticketId, msg.value);
    }

    // Simple commit scheme example:
    // ticketId = keccak256(abi.encodePacked(msg.sender, secret, number))
    function reveal(bytes32 ticketId, bytes32 secret, uint256 number) external {
        require(block.timestamp >= commitDeadline && block.timestamp < revealDeadline, "not in reveal phase");
        TicketCommit memory t = tickets[ticketId];
        require(t.buyer == msg.sender, "not buyer");
        require(!revealed[msg.sender], "already revealed");

        bytes32 recompute = keccak256(abi.encodePacked(msg.sender, secret, number));
        require(recompute == t.commit, "commit mismatch");

        revealed[msg.sender] = true;
        emit TicketRevealed(msg.sender, ticketId, number);
    }

    function drawWinner(bytes32 entropy) external onlyOwner {
        require(block.timestamp >= revealDeadline, "reveal not over");
        require(!drawn, "already drawn");
        require(ticketIds.length > 0, "no tickets");

        // very simple randomness placeholder: hash entropy with last blockhash
        bytes32 h = keccak256(abi.encodePacked(entropy, blockhash(block.number - 1), roundId, pot));
        uint256 idx = uint256(h) % ticketIds.length;
        address candidate = tickets[ticketIds[idx]].buyer;
        winner = candidate;
        drawn = true;
        emit Drawn(roundId, winner, pot);
    }

    function claimPrize() external nonReentrant {
        require(drawn, "not drawn");
        require(msg.sender == winner, "not winner");
        uint256 amount = pot;
        pot = 0;
        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok, "transfer failed");
        emit PrizeClaimed(msg.sender, amount);
    }

    function getTicketCount() external view returns (uint256) {
        return ticketIds.length;
    }
}


