// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import {Test} from "forge-std/Test.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {AgentPay} from "../src/AgentPay.sol";
import {IAgentRegistry} from "../src/IAgentRegistry.sol";
import {MiniIdentityRegistry} from "../script/Deploy.s.sol";
interface IUSD8 is IERC20 {
    function decimals() external view returns(uint8);
    function name() external view returns(string memory);
    function DOMAIN_SEPARATOR() external view returns(bytes32);
    function authorizationState(address,bytes32) external view returns(bool);
    function cancelAuthorization(address,bytes32,uint8,bytes32,bytes32) external;
}
/// @notice Real deployed tUSD8 execution on an isolated RPC fork; never live testnet TX evidence.
contract ForkTest is Test {
    IUSD8 constant token = IUSD8(0x456569838f1d43009A91ebA4263147Afd7233483);
    AgentPay app;
    address payer;
    address owner;
    address treasury;
    uint256 constant KEY = 0xA11CE;
    bytes32 constant SPEC = keccak256("approved agent service request");
    function setUp() public {
        vm.skip(address(token).code.length == 0, "RPC fork required; use --fork-url https://rpc-test.qday.info");
        payer = vm.addr(KEY); owner=makeAddr("service-owner");treasury=makeAddr("fee-treasury");
        MiniIdentityRegistry registry = new MiniIdentityRegistry();
        app = new AgentPay(IERC20(address(token)), IAgentRegistry(address(registry)),treasury);
        vm.startPrank(owner);registry.register("ipfs://agent-card");app.setOffer(1,5e6,true);vm.stopPrank();
        deal(address(token),payer,20e6);
    }
    function digest(bytes32 job,uint256 after_,uint256 before_) internal view returns(bytes32) {
        return keccak256(abi.encodePacked("\x19\x01",token.DOMAIN_SEPARATOR(),keccak256(abi.encode(
            keccak256("ReceiveWithAuthorization(address from,address to,uint256 value,uint256 validAfter,uint256 validBefore,bytes32 nonce)"),
            payer,address(app),5e6,after_,before_,app.authorizationNonce(job,1,SPEC)))));
    }
    function test_fork_tokenMetadata() public view {assertEq(token.decimals(),6);assertEq(token.name(),"tUSD8");}
    function test_fork_realTokenDirectSettlementAndReplay() public {
        bytes32 job=keccak256("direct");vm.startPrank(payer);token.approve(address(app),5e6);app.pay(job,1,SPEC);
        vm.expectRevert(abi.encodeWithSelector(AgentPay.AlreadyPaid.selector,job));app.pay(job,1,SPEC);vm.stopPrank();
        assertEq(token.balanceOf(owner),4_975_000);assertEq(token.balanceOf(treasury),25_000);assertEq(token.balanceOf(payer),15e6);
    }
    function test_fork_realTokenGaslessAndReplay() public {
        bytes32 job=keccak256("gasless");uint256 before_=block.timestamp+300;
        (uint8 v,bytes32 r,bytes32 s)=vm.sign(KEY,digest(job,0,before_));
        app.payWithAuthorization(job,1,payer,SPEC,0,before_,v,r,s);
        assertTrue(token.authorizationState(payer,app.authorizationNonce(job,1,SPEC)));
        assertEq(token.balanceOf(owner),4_975_000);assertEq(token.balanceOf(treasury),25_000);
        vm.expectRevert(abi.encodeWithSelector(AgentPay.AlreadyPaid.selector,job));app.payWithAuthorization(job,1,payer,SPEC,0,before_,v,r,s);
    }
    function test_fork_realTokenExpiredRejectsAndRollsBackJob() public {
        bytes32 job=keccak256("expired");uint256 before_=block.timestamp-1;
        (uint8 v,bytes32 r,bytes32 s)=vm.sign(KEY,digest(job,0,before_));
        vm.expectRevert();app.payWithAuthorization(job,1,payer,SPEC,0,before_,v,r,s);
        (,,,uint64 paidAt,)=app.jobs(job);assertEq(paidAt,0);assertEq(token.balanceOf(payer),20e6);
    }
    function test_fork_realTokenWrongSignerRejects() public {
        bytes32 job=keccak256("wrong-signer");uint256 before_=block.timestamp+300;
        (uint8 v,bytes32 r,bytes32 s)=vm.sign(0xB0B,digest(job,0,before_));
        vm.expectRevert();app.payWithAuthorization(job,1,payer,SPEC,0,before_,v,r,s);
        assertEq(app.jobCount(1),0);
    }
    function test_fork_realTokenCancellationRejectsRelay() public {
        bytes32 job=keccak256("cancelled");uint256 before_=block.timestamp+300;
        bytes32 nonce=app.authorizationNonce(job,1,SPEC);
        bytes32 cancelDigest=keccak256(abi.encodePacked("\x19\x01",token.DOMAIN_SEPARATOR(),keccak256(abi.encode(
            keccak256("CancelAuthorization(address authorizer,bytes32 nonce)"),payer,nonce))));
        (uint8 cv,bytes32 cr,bytes32 cs)=vm.sign(KEY,cancelDigest);token.cancelAuthorization(payer,nonce,cv,cr,cs);
        assertTrue(token.authorizationState(payer,nonce));
        (uint8 v,bytes32 r,bytes32 s)=vm.sign(KEY,digest(job,0,before_));
        vm.expectRevert();app.payWithAuthorization(job,1,payer,SPEC,0,before_,v,r,s);assertEq(app.jobCount(1),0);
    }
}
