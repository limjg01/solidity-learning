import hre from "hardhat";
import { MyToken, TinyBank } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { expect } from "chai";
import { DECIMALS, MINTING_AMOUNT } from "./constant";

describe("TinyBank", () => {
    let signers: HardhatEthersSigner[];
    let myTokenC: MyToken;
    let tinyBankC: TinyBank;

    beforeEach(async () => {
        signers = await hre.ethers.getSigners();

        myTokenC = await hre.ethers.deployContract("MyToken", [
            "MyToken",
            "MT",
            DECIMALS,
            MINTING_AMOUNT,
        ]);

        tinyBankC = await hre.ethers.deployContract("TinyBank", [
            await myTokenC.getAddress(),
        ]);

        await myTokenC.setManager(await tinyBankC.getAddress());
    });

    describe("Staking", () => {
        it("should stake 50 MT", async () => {
            const signer0 = signers[0];
            const stakingAmount = hre.ethers.parseUnits("50", DECIMALS);

            await myTokenC.approve(
                await tinyBankC.getAddress(),
                stakingAmount,
            );

            await expect(tinyBankC.stake(stakingAmount))
                .to.emit(tinyBankC, "Staked")
                .withArgs(signer0.address, stakingAmount);

            expect(await tinyBankC.staked(signer0.address))
                .equal(stakingAmount);

            expect(await tinyBankC.totalStaked())
                .equal(stakingAmount);

            expect(await myTokenC.balanceOf(await tinyBankC.getAddress()))
                .equal(stakingAmount);
        });
    });

    describe("Withdrawn", () => {
        it("should Withdrawn staked tokens", async () => {
            const signer0 = signers[0];
            const stakingAmount = hre.ethers.parseUnits("50", DECIMALS);

            await myTokenC.approve(
                await tinyBankC.getAddress(),
                stakingAmount,
            );

            await tinyBankC.stake(stakingAmount);

            await expect(tinyBankC.Withdrawn(stakingAmount))
                .to.emit(tinyBankC, "Withdrawn")
                .withArgs(stakingAmount, signer0.address);

            expect(await tinyBankC.staked(signer0.address))
                .equal(0n);
        });
    });

    describe("Reward", () => {
        it("should receive reward", async () => {
            const signer0 = signers[0];
            const stakingAmount = hre.ethers.parseUnits("50", DECIMALS);

            await myTokenC.approve(
                await tinyBankC.getAddress(),
                stakingAmount,
            );

            await tinyBankC.stake(stakingAmount);

            const BLOCKS = 5n;
            const transferAmount = hre.ethers.parseUnits("1", DECIMALS);

            for (let i = 0n; i < BLOCKS; i++) {
                await myTokenC.transfer(
                    transferAmount,
                    signer0.address,
                );
            }

            await tinyBankC.Withdrawn(stakingAmount);

            expect(await myTokenC.balanceOf(signer0.address))
                .equal(
                    hre.ethers.parseUnits(
                        (BLOCKS + MINTING_AMOUNT + 1n).toString(),
                        DECIMALS,
                    ),
                );
        });

        it("should revert when changing rewardperblock by hacker", async () => {
            const hacker = signers[2];
            const rewardToChange = hre.ethers.parseUnits("10000", DECIMALS);

            await expect(
                tinyBankC.connect(hacker).setRewardPerBlock(rewardToChange),
            ).to.be.revertedWith(
                "You are not authorized to manage this contract",
            );
        });
    });
});
