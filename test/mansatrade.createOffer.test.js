const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MansaTrade", function () {
  async function deployFixture() {
    const [deployer, user, firDiv, secDiv] = await ethers.getSigners();
    const MansaTrade = await ethers.getContractFactory("MansaTrade");
    const contract = await MansaTrade.deploy(firDiv.address, secDiv.address);
    await contract.waitForDeployment();
    return { contract, deployer, user };
  }

  it("creates an offer and persists all fields", async function () {
    const { contract, user } = await deployFixture();

    const args = {
      tokenAddress: ethers.ZeroAddress,
      fiat: "USD",
      rate: "1.00",
      paymentOptions: "Bank Transfer",
      publicKey: "buyer-pubkey",
      offerTerms: "Fast settlement",
      timeLimit: 30,
      eth: true,
      tokenAmount: 1000n,
      minLimit: 10n,
      maxLimit: 500n
    };

    await contract
      .connect(user)
      .createOffer(
        args.tokenAddress,
        args.fiat,
        args.rate,
        args.paymentOptions,
        args.publicKey,
        args.offerTerms,
        args.timeLimit,
        args.eth,
        args.tokenAmount,
        args.minLimit,
        args.maxLimit
      );

    const offers = await contract.getOffers();
    expect(offers.length).to.equal(1);

    const created = offers[0];
    expect(created.owner).to.equal(user.address);
    expect(created.token_address).to.equal(args.tokenAddress);
    expect(created.fiat).to.equal(args.fiat);
    expect(created.rate).to.equal(args.rate);
    expect(created.payment_options).to.equal(args.paymentOptions);
    expect(created.public_key).to.equal(args.publicKey);
    expect(created.offer_terms).to.equal(args.offerTerms);
    expect(created.token_amount).to.equal(args.tokenAmount);
    expect(created.min_limit).to.equal(args.minLimit);
    expect(created.max_limit).to.equal(args.maxLimit);
    expect(created.bought).to.equal(0);
    expect(created.offer_index).to.equal(0);
    expect(created.time_limit).to.equal(args.timeLimit);
    expect(created.status).to.equal(true);
    expect(created.eth).to.equal(true);
  });
});
