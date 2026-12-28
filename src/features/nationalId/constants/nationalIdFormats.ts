import type { CountryCode } from "@/interfaces/Common";
import type { NationalIdFormat } from "../interfaces/NationalId";
import {
  readEgypt,
  readEmirates,
  readKuwait,
  readLengthOnly,
  readQatar,
  readSaudi,
} from "../utils/readers";

export const nationalIdFormats: Record<CountryCode, NationalIdFormat> = {
  EG: { lengths: [14], mask: "# ###### ## #####", read: readEgypt },
  SA: { lengths: [10], mask: "##########", read: readSaudi },
  AE: { lengths: [15], mask: "###-####-#######-#", read: readEmirates },
  KW: { lengths: [12], mask: "# ###### #####", read: readKuwait },
  QA: { lengths: [11], mask: "### ### #####", read: readQatar },
  BH: { lengths: [9], mask: "#########", read: readLengthOnly },
  OM: { lengths: [8, 9], mask: "#########", read: readLengthOnly },
};
