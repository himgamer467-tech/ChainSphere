const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ChainSphereCharacter", () => {
  it("mints once per address with on-chain metadata", async () => {
    const [a, b] = await ethers.getSigners();
    const c = await ethers.deployContract("ChainSphereCharacter");
    await c.mint();
    expect(await c.ownerOf(1)).to.equal(a.address);
    await expect(c.mint()).to.be.revertedWithCustomError(c, "AlreadyMinted");
    await c.connect(b).mint();
    const meta = JSON.parse(Buffer.from((await c.tokenURI(2)).split(",")[1], "base64").toString());
    expect(meta.name).to.equal("ChainSphere Guardian #2");
    await expect(c.tokenURI(9)).to.be.revertedWithCustomError(c, "ERC721NonexistentToken");
  });
});
