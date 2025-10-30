const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const FHELottery = await hre.ethers.getContractFactory("FHELottery");
  const lottery = await FHELottery.deploy();
  await lottery.waitForDeployment();

  console.log("FHELottery deployed to:", await lottery.getAddress());

  // start a round: commit 10 minutes, reveal 10 minutes, price 0.01 ether
  const tx = await lottery.startRound(600, 600, hre.ethers.parseEther("0.01"));
  await tx.wait();
  console.log("Round started");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});


