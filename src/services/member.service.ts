import * as bcrypt from "bcryptjs";
import MemberModel from "../models/member.model";
import OrderModel from "../models/order.model";
import {
  LoginInput,
  Member,
  MemberInput,
  MemberStatus,
  MemberType,
  MemberUpdateInput,
  TopBuyer,
} from "../types/member";
import { OrderStatus } from "../types/order";
import AppError from "../utils/app-error";
import { Types } from "mongoose";
import { validateLoginInput, validateSignupInput } from "../utils/validate-auth-input";

class MemberService {
  private readonly memberModel;

  constructor() {
    this.memberModel = MemberModel;
  }

  public async signup(input: MemberInput): Promise<Member> {
    input = validateSignupInput(input);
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
    input = validateLoginInput(input);
    const member = await this.memberModel
      .findOne({
        memberPhone: input.memberPhone,
        memberStatus: { $ne: MemberStatus.DELETE },
      })
      .select("+memberPassword")
      .exec();

    if (!member) {
      throw new AppError(401, "Phone number or password is incorrect");
    }

    if (member.memberStatus === MemberStatus.BLOCK) {
      throw new AppError(403, "Member is blocked");
    }

    const isPasswordCorrect = await bcrypt.compare(
      input.memberPassword,
      member.memberPassword,
    );

    if (!isPasswordCorrect) {
      throw new AppError(401, "Phone number or password is incorrect");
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
    if (input.memberNick !== undefined) {
      const memberNick = String(input.memberNick).trim();
      if (memberNick.length < 2 || memberNick.length > 40)
        throw new AppError(400, "Member nickname must be between 2 and 40 characters");
      update.memberNick = memberNick;
    }
    if (input.memberPhone !== undefined) {
      const memberPhone = String(input.memberPhone).trim();
      if (!/^[+0-9()\s-]{7,24}$/.test(memberPhone))
        throw new AppError(400, "Enter a valid member phone number");
      update.memberPhone = memberPhone;
    }
    if (input.memberAddress !== undefined)
      update.memberAddress = String(input.memberAddress).trim().slice(0, 300);
    if (input.memberDesc !== undefined)
      update.memberDesc = String(input.memberDesc).trim().slice(0, 1000);
    if (input.memberImage !== undefined) update.memberImage = input.memberImage;
    if (input.memberPassword) {
      if (input.memberPassword.length < 8 || input.memberPassword.length > 72)
        throw new AppError(400, "Member password must be between 8 and 72 characters");
      update.memberPassword = await bcrypt.hash(input.memberPassword, 10);
    }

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

  public async createFirstAdmin(input: MemberInput): Promise<Member> {
    input = validateSignupInput(input);
    const existingAdmin = await this.memberModel.exists({ memberType: MemberType.ADMIN });
    if (existingAdmin) throw new AppError(409, "Admin account already exists");
    const memberPassword = await bcrypt.hash(input.memberPassword, 10);
    try {
      const admin = await this.memberModel.create({
        memberType: MemberType.ADMIN,
        memberNick: input.memberNick,
        memberPhone: input.memberPhone,
        memberPassword,
        memberImage: input.memberImage,
        memberAddress: input.memberAddress,
        memberDesc: input.memberDesc,
      });
      const result = admin.toObject() as Member;
      delete result.memberPassword;
      return result;
    } catch (_error) {
      throw new AppError(400, "Admin account could not be created");
    }
  }

  public async adminLogin(input: LoginInput): Promise<Member> {
    const member = await this.login(input);
    if (member.memberType !== MemberType.ADMIN)
      throw new AppError(403, "Admin access is required");
    return member;
  }

  public async getUsers(): Promise<Member[]> {
    return (await this.memberModel
      .find({ memberType: MemberType.USER })
      .sort({ createdAt: -1 })
      .lean()) as Member[];
  }

  public async getTopUsers(): Promise<Partial<Member>[]> {
    return this.memberModel
      .find({ memberType: MemberType.USER, memberStatus: MemberStatus.ACTIVE })
      .select("memberNick memberImage memberPoints memberAddress memberDesc")
      .sort({ memberPoints: -1, createdAt: 1 })
      .limit(4)
      .lean();
  }

  public async getTopBuyers(): Promise<TopBuyer[]> {
    return OrderModel.aggregate<TopBuyer>([
      { $match: { orderStatus: OrderStatus.FINISH } },
      {
        $group: {
          _id: "$memberId",
          orderCount: { $sum: 1 },
          totalSpent: { $sum: "$orderTotal" },
        },
      },
      {
        $lookup: {
          from: "members",
          localField: "_id",
          foreignField: "_id",
          as: "member",
        },
      },
      { $unwind: "$member" },
      {
        $match: {
          "member.memberType": MemberType.USER,
          "member.memberStatus": MemberStatus.ACTIVE,
        },
      },
      { $sort: { totalSpent: -1, orderCount: -1, _id: 1 } },
      { $limit: 3 },
      {
        $project: {
          _id: "$member._id",
          memberNick: "$member.memberNick",
          memberImage: "$member.memberImage",
          orderCount: 1,
          totalSpent: 1,
        },
      },
    ]).exec();
  }

  public async getPublicMember(id: string): Promise<Partial<Member>> {
    if (!Types.ObjectId.isValid(id)) throw new AppError(400, "Invalid member id");
    const member = await this.memberModel
      .findOne({ _id: id, memberType: MemberType.USER, memberStatus: MemberStatus.ACTIVE })
      .select("memberNick memberImage memberPoints memberAddress memberDesc createdAt")
      .lean();
    if (!member) throw new AppError(404, "Member was not found");
    return member as Partial<Member>;
  }

  public async updateUserStatus(id: string, status: MemberStatus): Promise<Member> {
    if (!Types.ObjectId.isValid(id)) throw new AppError(400, "Invalid member id");
    if (!Object.values(MemberStatus).includes(status))
      throw new AppError(400, "Invalid member status");
    const member = await this.memberModel
      .findOneAndUpdate(
        { _id: id, memberType: MemberType.USER },
        { memberStatus: status },
        { new: true, runValidators: true },
      )
      .lean();
    if (!member) throw new AppError(404, "Member was not found");
    return member as Member;
  }
}

export default MemberService;
