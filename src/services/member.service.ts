import * as bcrypt from "bcryptjs";
import MemberModel from "../models/member.model";
import {
  LoginInput,
  Member,
  MemberInput,
  MemberStatus,
  MemberUpdateInput,
} from "../types/member";
import AppError from "../utils/app-error";
import { Types } from "mongoose";

class MemberService {
  private readonly memberModel;

  constructor() {
    this.memberModel = MemberModel;
  }

  public async signup(input: MemberInput): Promise<Member> {
    const existingMember = await this.memberModel
      .findOne({
        $or: [
          { memberNick: input.memberNick },
          { memberPhone: input.memberPhone },
        ],
      })
      .lean()
      .exec();

    if (existingMember) {
      throw new AppError(
        409,
        "Member nickname or phone number is already in use",
      );
    }

    const salt = await bcrypt.genSalt();
    const memberPassword = await bcrypt.hash(input.memberPassword, salt);
    const createdMember = await this.memberModel.create({
      memberNick: input.memberNick,
      memberPhone: input.memberPhone,
      memberPassword,
      memberImage: input.memberImage,
      memberAddress: input.memberAddress,
      memberDesc: input.memberDesc,
    });
    const member = createdMember.toObject() as Member;

    delete member.memberPassword;

    return member;
  }

  public async login(input: LoginInput): Promise<Member> {
    const member = await this.memberModel
      .findOne({
        memberPhone: input.memberPhone,
        memberStatus: { $ne: MemberStatus.DELETE },
      })
      .select("+memberPassword")
      .exec();

    if (!member) {
      throw new AppError(404, "Member with this phone number was not found");
    }

    if (member.memberStatus === MemberStatus.BLOCK) {
      throw new AppError(403, "Member is blocked");
    }

    const isPasswordCorrect = await bcrypt.compare(
      input.memberPassword,
      member.memberPassword,
    );

    if (!isPasswordCorrect) {
      throw new AppError(401, "Password is incorrect");
    }

    const result = member.toObject() as Member;

    delete result.memberPassword;

    return result;
  }

  public async getMemberById(memberId: string): Promise<Member> {
    if (!Types.ObjectId.isValid(memberId)) {
      throw new AppError(401, "Authentication token is invalid");
    }

    const member = await this.memberModel
      .findOne({ _id: memberId, memberStatus: MemberStatus.ACTIVE })
      .lean()
      .exec();

    if (!member) throw new AppError(401, "Member is not active");
    return member as Member;
  }

  public async updateMember(
    memberId: string,
    input: MemberUpdateInput,
  ): Promise<Member> {
    const update: MemberUpdateInput = {};
    if (input.memberNick !== undefined) update.memberNick = input.memberNick;
    if (input.memberPhone !== undefined) update.memberPhone = input.memberPhone;
    if (input.memberAddress !== undefined)
      update.memberAddress = input.memberAddress;
    if (input.memberDesc !== undefined) update.memberDesc = input.memberDesc;
    if (input.memberImage !== undefined) update.memberImage = input.memberImage;
    if (input.memberPassword)
      update.memberPassword = await bcrypt.hash(input.memberPassword, 10);

    try {
      const member = await this.memberModel
        .findByIdAndUpdate(memberId, update, { new: true, runValidators: true })
        .lean()
        .exec();
      if (!member) throw new AppError(404, "Member was not found");
      return member as Member;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(409, "Member nickname or phone number is in use");
    }
  }
}

export default MemberService;
