import hre from "hardhat";
import { MyToken } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { expect } from "chai";
import { DECIMALS, MINTING_AMOUNT } from "./constant";

describe("My Token", () => {
    let signers: HardhatEthersSigner[];
    let myTokenC: MyToken;

    beforeEach(async () => {
        signers = await hre.ethers.getSigners();

        myTokenC = await hre.ethers.deployContract("MyToken", [
            "MyToken",
            "MT",
            DECIMALS,
            MINTING_AMOUNT,
        ]);
    });

    describe("Basic state value check", () => {
        it("should check name", async () => {
            expect(await myTokenC.name()).to.equal("MyToken");
        });

        it("should check symbol", async () => {
            expect(await myTokenC.symbol()).to.equal("MT");
        });

        it("should check decimals", async () => {
            expect(await myTokenC.decimals()).to.equal(DECIMALS);
        });

        it("should return 100 total supply", async () => {
            expect(await myTokenC.totalSupply()).to.equal(
                MINTING_AMOUNT * 10n ** DECIMALS,
            );
        });
    });

    describe("Mint", () => {
        it("should return initial supply + 1MT balance for signer 0", async () => {
            const signer0 = signers[0];
            const oneMt = hre.ethers.parseUnits("1", DECIMALS);

            await myTokenC.mint(oneMt, signer0.address);

            expect(await myTokenC.balanceOf(signer0.address)).equal(
                MINTING_AMOUNT * 10n ** DECIMALS + oneMt,
            );
        });

        it("should revert when minting infinity", async () => {
            const signer2 = signers[2];
            const amount = hre.ethers.parseUnits("10000", DECIMALS);

            await expect(
                myTokenC.connect(signer2).mint(amount, signer2.address),
            ).to.be.revertedWith(
                "You are not authorized to manage this contract",
            );
        });
    });

    describe("Transfer", () => {
        it("should have 0.5MT", async () => {
            const signer0 = signers[0];
            const signer1 = signers[1];
            const amount = hre.ethers.parseUnits("0.5", DECIMALS);

            await expect(
                myTokenC.transfer(amount, signer1.address),
            ).to.emit(myTokenC, "Transfer")
                .withArgs(signer0.address, signer1.address, amount);

            expect(await myTokenC.balanceOf(signer1.address)).equal(amount);
        });

        it("should be reverted with insufficient balance!! error", async () => {
            const signer1 = signers[1];
            const amount = hre.ethers.parseUnits(
                (MINTING_AMOUNT + 1n).toString(),
                DECIMALS,
            );

            await expect(
                myTokenC.transfer(amount, signer1.address),
            ).to.be.revertedWith("insufficient balance!!");
        });
    });

    describe("TransferFrom", () => {
        it("should emit Approval event", async () => {
            const signer1 = signers[1];
            const amount = hre.ethers.parseUnits("10", DECIMALS);

            await expect(
                myTokenC.approve(signer1.address, amount),
            ).to.emit(myTokenC, "Approval")
                .withArgs(signer1.address, amount);
        });

        it("should be reverted with insufficient allowance error", async () => {
            const signer0 = signers[0];
            const signer1 = signers[1];

            await expect(
                myTokenC.connect(signer1).transferFrom(
                    signer0.address,
                    signer1.address,
                    hre.ethers.parseUnits("1", DECIMALS),
                ),
            ).to.be.revertedWith("insufficient allowance!");
        });

        it("should approve and transferFrom 10 MT", async () => {
            const signer0 = signers[0];
            const signer1 = signers[1];
            const amount = hre.ethers.parseUnits("10", DECIMALS);

            await myTokenC.approve(signer1.address, amount);

            await expect(
                myTokenC.connect(signer1).transferFrom(
                    signer0.address,
                    signer1.address,
                    amount,
                ),
            ).to.emit(myTokenC, "Transfer")
                .withArgs(signer0.address, signer1.address, amount);

            expect(await myTokenC.balanceOf(signer1.address)).equal(amount);
        });
    });
});
