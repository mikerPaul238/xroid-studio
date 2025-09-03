export const MORE_OWNERS = [
  {
    id: "5b761923-dbb3-4a2b-a9ce-1f8246f968a2",
    email: "yu.sml.kab@gmail.com",
  },
  {
    id: "97792fc2-7efb-4215-883f-7e18def73d4f",
    email: "kawasaki012oif@gmail.com",
  },
  {
    id: "91dd93a8-5f4b-4748-87e4-eaecbc04439a",
    email: "arrangenet@gmail.com",
  },
  {
    id: "CSPQYQ8gRPckbxPlphwnWnmRLbE2",
    email: "ayamatsuyama.work@gmail.com",
  },
  {
    id: "f808764f-a03f-46cd-abdc-14c1a2f9a001",
    email: "gyokin313@gmail.com",
  },
  {
    id: "3a82b3d8-8521-46d2-8c5d-276b3e96547e",
    email: "kyosuke.nakada.94@gmail.com",
  },
  {
    id: "20PsOXafu2dJyVPLXY9roTXP8B23",
    email: "miyaji.se@enfac.co.jp",
  },
  {
    id: "OLSnhP7OcmZhABi1fFS8v10l09B3",
    email: "zach@wilab.com",
  },
  {
    id: "ecd485bd-c329-4d3a-ad73-c4f5c24718a8",
    email: "chiemi.amano@gmail.com",
  },
  {
    id: "V9qiKaJtYmhfQa8tjI79qk2d3dr1",
    email: "hitsuji8shiro5@gmail.com",
  },
  {
    id: "d5331c49-3348-45a0-aee8-100c799a43c5",
    email: "record8memory@gmail.com",
  },
  {
    id: "3a581988-ea61-4a9c-9104-84d5d66fe1fc",
    email: "webmaster@growth-rings.co.jp",
  },
  {
    id: "47a26971-cc05-4797-bc57-4c0fdf11b85f",
    email: "ku.matsuda@gmail.com",
  },
  {
    id: "lUzjtHY9NvOKOpuZVB1mGieK62u1",
    email: "sakiafunoki@gmail.com",
  },
  {
    id: "lM2iNTajp0coWrDYBatKabeGsFK2",
    email: "ryujumatsumoto1@gmail.com",
  },
  {
    id: "Ux8ef0mo9BU8AwjMU4CCEd8H8dq2",
    email: "alex55334335@gmail.com",
  },
  {
    id: "0641beb6-6654-4bd7-a8f3-8385a783d198",
    email: "s.sano@writing-partner.net",
  },
  {
    email: "yumi224flower@gmail.com",
    id: "1529dd99-b71c-459c-b8d9-48530bbe0902",
  },
  {
    email: "jibunmiraijyuku@gmail.com",
    id: "miehA9gOpFcrQhGn4ZmOTid2ovD2",
  },
  {
    email: "oto7earnest21@gmail.com",
    id: "2fGE61RL3tOrrHqY2tkl4nxAztq1",
  },
  {
    email: "tanaboo@gmail.com",
    id: "547fa2c1-029a-414b-9d45-8db78e0dbaa1",
  },
  {
    email: "okka_san2000@yahoo.co.jp",
    id: "c4dd06f3-4311-4f32-9f64-04b619b190d1",
  },
  {
    email: "tomita@cmajapan.co.jp",
    id: "",
  },
  {
    email: "midorimasuda8888@gmail.com",
    id: "f4fe6522-ad32-44ad-9611-1b8d5b8ca73e",
  },
  {
    email: "y.yoshihara365@gmail.com",
    id: "b16bc278-3c96-4db1-8c26-2f6ca0bb7d5b",
  },
  {
    email: "yoshinao2525@gmail.com",
    id: "PjmAkPPur2edPoProzkS3gidlIl1",
  },
]; //add more owners
export const OWNER_ID = "3c53c11d-159d-408e-921b-fe83c3922b1d"; // ikuta
export const TESTER_ID = "2c4zmb2XJfbDTscvYEpJYbdJEJo1"; //ngoc test
export const TEST_AND_OWNER_ID = [OWNER_ID, TESTER_ID];
export const OWNER_IDS = [OWNER_ID, ...MORE_OWNERS.map((owner) => owner.id)]; //add more owner ids
export const OWNER_EMAIL = ["ikuta@wowway.co.jp", "ikuta.wa@andom.co.jp"]; //ikuta
export const OWNER_EMAILS = OWNER_EMAIL.concat(MORE_OWNERS.map((owner) => owner.email)); //add more owner emails
export const ENA_AND_RABBIT_ID = ["character_Jw6bsdgG", "character_snyQFXVX", "character_sNBgLIxq"];
export const DEV_EMAILS = [
  "nguyenngocpfievk56@gmail.com",
  "nguyenngocpfievk56+1@gmail.com",
  "kubombo0007@gmail.com",
  "hoan.jackbauer@gmail.com",
  "dominh3214@gmail.com",
  "Nguyentragiang514@gmail.com",
  "lenamvn6b@gmail.com",
  "truongnguyen170820@gmail.com",
  "contact.tuandang@gmail.com",
];
export const SUPER_ADMIN_MAILS = [...OWNER_EMAILS, ...DEV_EMAILS];
