const { ethers, network } = require("hardhat");
async function main() {
  if ((await ethers.provider.getNetwork()).chainId !== 80002n) throw new Error(`Amoy only, got ${network.name}`);
  const c = await ethers.deployContract("ChainSphereCharacter");
  await c.waitForDeployment();
  console.log("NEXT_PUBLIC_CHARACTER_ADDRESS=" + (await c.getAddress()));
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
