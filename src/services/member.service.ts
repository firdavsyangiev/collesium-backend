import * as bcrypt from "bcryptjs";
import MemberModel from "../models/member.model";
import { Member, MemberInput } from "../types/member";
import AppError from "../utils/app-error";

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
}

export default MemberService;
