"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPolicyPage() {
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);

  // Section refs
  const section1Ref = useRef<HTMLDivElement>(null);
  const section2Ref = useRef<HTMLDivElement>(null);
  const section3Ref = useRef<HTMLDivElement>(null);
  const section4Ref = useRef<HTMLDivElement>(null);
  const section5Ref = useRef<HTMLDivElement>(null);
  const section6Ref = useRef<HTMLDivElement>(null);
  const section7Ref = useRef<HTMLDivElement>(null);
  const section8Ref = useRef<HTMLDivElement>(null);
  const section9Ref = useRef<HTMLDivElement>(null);
  const section10Ref = useRef<HTMLDivElement>(null);
  const section11Ref = useRef<HTMLDivElement>(null);
  const section12Ref = useRef<HTMLDivElement>(null);
  const section13Ref = useRef<HTMLDivElement>(null);

  // Detect mobile vs web
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const scrollToSection = (ref: React.RefObject<HTMLDivElement | null>) => {
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const openLink = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const buildBulletPoint = (text: string) => (
    <div className="flex items-start py-1">
      <span className="mr-2">•</span>
      <span className="text-white text-sm leading-relaxed" style={{ fontFamily: "var(--font-lato)" }}>
        {text}
      </span>
    </div>
  );

  const bulletPointText = (title: string, description: string) => (
    <div className="flex items-start pb-3">
      <span className="mr-2">•</span>
      <div className="flex-1">
        <span className="text-white font-bold text-sm" style={{ fontFamily: "var(--font-lato)" }}>
          {title}{" "}
        </span>
        <span className="text-white text-sm leading-relaxed" style={{ fontFamily: "var(--font-lato)" }}>
          {description}
        </span>
      </div>
    </div>
  );

  const buildListItem = (item: string) => (
    <div className="flex items-start py-1 pl-8">
      <span className="mr-2">-</span>
      <span className="text-white text-sm" style={{ fontFamily: "var(--font-lato)" }}>
        {item}
      </span>
    </div>
  );

  const questionAndAnswer = (question: string, answer: string) => (
    <div className="py-2">
      <h3 className="text-white font-bold text-sm mb-1" style={{ fontFamily: "var(--font-lato)" }}>
        {question}
      </h3>
      <p className="text-white text-sm leading-relaxed" style={{ fontFamily: "var(--font-lato)" }}>
        {answer}
      </p>
    </div>
  );

  const buildLink = (text: string, index: number) => {
    const refs = [
      section1Ref,
      section2Ref,
      section3Ref,
      section4Ref,
      section5Ref,
      section6Ref,
      section7Ref,
      section8Ref,
      section9Ref,
      section10Ref,
      section11Ref,
      section12Ref,
      section13Ref,
    ];

    return (
      <button
        onClick={() => scrollToSection(refs[index - 1])}
        className="text-left py-1 text-[var(--kHeadingsAndLogosColor)] text-sm hover:underline transition-colors"
        style={{ fontFamily: "var(--font-lato)" }}
      >
        {text}
      </button>
    );
  };

  return (
    <div style={{ fontFamily: "var(--font-lato)" }} className="bg-black min-h-screen">
      {!isMobile && <NavBar />}
      
      {/* Mobile Header */}
      {isMobile && (
        <div className="sticky top-0 z-10 bg-black border-b border-white/10 px-4 py-3">
          <button
            onClick={() => router.back()}
            className="flex items-center text-white hover:opacity-80 transition-opacity"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            <span className="font-semibold">Back</span>
          </button>
        </div>
      )}

      {/* Content */}
      <div
        className={`${
          isMobile ? "px-4 py-6" : "px-[8%] py-8"
        } max-w-4xl mx-auto`}
      >
        {/* Heading */}
        <h1
          className={`${
            isMobile ? "text-2xl" : "text-3xl"
          } font-bold text-white mb-6`}
          style={{ fontFamily: "var(--font-lato)" }}
        >
          Privacy Policy
        </h1>

        {/* Last Updated */}
        <div className="mb-6">
          <p className="text-white text-sm leading-relaxed">
            <span className="font-bold">Last updated </span>
            <span className="font-bold">April 01, 2023</span>
          </p>
        </div>

        {/* Legal Entity */}
        <div className="mb-6">
          <h2 className="text-white font-bold text-base mb-2">LEGAL ENTITY</h2>
          <p className="text-white text-sm leading-relaxed mb-4">
            QAP is operated by Nyoko. Any references to &apos;we&apos;, &apos;our&apos;, or &apos;us&apos; in this document refer to Nyoko, the legal entity responsible for the operation of QAP. All legal agreements, including user data handling and service usage, are entered into with Nyoko.
          </p>
          <p className="text-white text-sm leading-relaxed">
            This privacy notice for Nyoko Inc (doing business as Nyoko) (&quot;<span className="font-bold">Nyoko</span>&quot;, &quot;<span className="font-bold">we</span>&quot;, &quot;<span className="font-bold">us</span>&quot;, or &quot;<span className="font-bold">our</span>&quot;), describes how and why we might collect, store, use, and/or share (&quot;<span className="font-bold">process</span>&quot;) your information when you use our services (&quot;<span className="font-bold">Services</span>&quot;), such as when you:
          </p>
        </div>

        {buildBulletPoint("Visit our website at https://qpcdoha.com, or any website of ours that links to this privacy notice")}
        {buildBulletPoint("Download and use our mobile application Nyoko, or any other application of ours that links to this privacy notice")}
        {buildBulletPoint("Engage with us in other related ways, including any sales, marketing, or events")}

        <div className="my-6">
          <p className="text-white text-sm leading-relaxed">
            <span className="font-bold">Questions or concerns? </span>
            Reading this privacy notice will help you understand your privacy rights and choices. If you do not agree with our policies and practices, please do not use our Services. If you still have any questions or concerns, please contact us at{" "}
            <span className="font-bold">contact@nyoko.com.</span>
          </p>
        </div>

        {/* Summary of Key Points */}
        <div className="my-6">
          <h2 className="text-white font-bold text-lg mb-2">SUMMARY OF KEY POINTS</h2>
          <p className="text-white text-sm italic leading-relaxed">
            This summary provides key points from our privacy notice, but you can find out more details about any of these topics by clicking the link following each key point or by using our table of contents below to find the section you are looking for.
          </p>
        </div>

        {questionAndAnswer(
          "What personal information do we process?",
          "When you visit, use, or navigate our Services, we may process personal information depending on how you interact with Nyoko and the Services, the choices you make, and the products and features you use. Learn more about personal information you disclose to us"
        )}
        {questionAndAnswer(
          "Do we process any sensitive personal information?",
          "We do not process sensitive personal information."
        )}
        {questionAndAnswer(
          "Do we receive any information from third parties?",
          "We do not receive any information from third parties."
        )}
        {questionAndAnswer(
          "How do we process your information?",
          "We process your information to provide, improve, and administer our Services, communicate with you, for security and fraud prevention, and to comply with law. We may also process your information for other purposes with your consent. We process your information only when we have a valid legal reason to do so. Learn more about how we process your information"
        )}
        {questionAndAnswer(
          "In what situations and with which parties do we share personal information?",
          "We may share information in specific situations and with specific third parties. Learn more about when and with whom we share your personal information."
        )}
        {questionAndAnswer(
          "How do we keep your information safe?",
          "We have organizational and technical processes and procedures in place to protect your personal information. However, no electronic transmission over the internet or information storage technology can be guaranteed to be 100% secure, so we cannot promise or guarantee that hackers, cybercriminals, or other unauthorized third parties will not be able to defeat our security and improperly collect, access, steal, or modify your information. Learn more about how we keep your information safe"
        )}
        {questionAndAnswer(
          "What are your rights?",
          "Depending on where you are located geographically, you may have certain rights regarding your personal information. Learn more about your privacy rights"
        )}
        {questionAndAnswer(
          "How do you exercise your rights?",
          "The easiest way is by visiting support@nyoko.com, or by contacting us."
        )}
        {questionAndAnswer(
          "Want to learn more about what Nyoko does with any information we collect?",
          "Review the privacy notice in full."
        )}

        {/* Table of Contents */}
        <div className="my-8">
          <h2 className="text-white font-bold text-lg mb-4">TABLE OF CONTENTS</h2>
          <div className="space-y-1">
            {buildLink("1. WHAT INFORMATION DO WE COLLECT?", 1)}
            {buildLink("2. HOW DO WE PROCESS YOUR INFORMATION?", 2)}
            {buildLink("3. WHEN AND WITH WHOM DO WE SHARE YOUR PERSONAL INFORMATION?", 3)}
            {buildLink("4. DO WE USE COOKIES TRACKING TECHNOLOGIES?", 4)}
            {buildLink("5. HOW LONG DO WE KEEP YOUR INFORMATION?", 5)}
            {buildLink("6. HOW DO WE KEEP YOUR INFORMATION SAFE?", 6)}
            {buildLink("7. DO WE COLLECT INFORMATION FROM MINORS?", 7)}
            {buildLink("8. WHAT ARE YOUR PRIVACY RIGHTS?", 8)}
            {buildLink("9. CONTROLS FOR DO-NOT-TRACK FEATURES", 9)}
            {buildLink("10. DO CALIFORNIA RESIDENTS HAVE SPECIFIC PRIVACY RIGHTS?", 10)}
            {buildLink("11. DO WE MAKE UPDATES TO THIS NOTICE?", 11)}
            {buildLink("12. HOW CAN YOU CONTACT US ABOUT THIS NOTICE?", 12)}
            {buildLink("13. HOW CAN YOU REVIEW, UPDATE, OR DELETE THE DATA WE COLLECT FROM YOU?", 13)}
          </div>
        </div>

        {/* Section 1 */}
        <div ref={section1Ref} className="my-8">
          <h2 className="text-white font-bold text-lg mb-4">
            1. WHAT INFORMATION DO WE COLLECT?
          </h2>
          
          <h3 className="text-white font-bold text-sm mb-2">
            Personal information you disclose to us
          </h3>
          
          <p className="text-white text-sm italic mb-4">
            In Short: We collect personal information that you provide to us.
          </p>
          
          <p className="text-white text-sm leading-relaxed mb-4">
            We collect personal information that you voluntarily provide to us when you register on the Services, express an interest in obtaining information about us or our products and Services, when you participate in activities on the Services, or otherwise when you contact us.
          </p>
          
          <p className="text-white text-sm leading-relaxed mb-2">
            <span className="font-bold">Personal Information Provided by You: </span>
            The personal information that we collect depends on the context of your interactions with us and the Services, the choices you make, and the products and features you use. The personal information we collect may include the following:
          </p>
          
          {buildListItem("Names")}
          {buildListItem("Phone Number")}
          {buildListItem("Email address")}
          {buildListItem("Job titles")}
          {buildListItem("Username")}
          {buildListItem("Passwords")}
          {buildListItem("Identification")}
          {buildListItem("Date of Birth")}
          {buildListItem("Clearance Certificate")}
          {buildListItem("Address")}
          
          <p className="text-white text-sm leading-relaxed my-4">
            <span className="font-bold">Sensitive Information:</span> We do not process sensitive information.
          </p>
          
          <p className="text-white text-sm leading-relaxed mb-2">
            <span className="font-bold">Application Data:</span> If you use our application(s), we also may collect the following information if you choose to provide us with access or permission:
          </p>
          
          {bulletPointText(
            "Geolocation Information.",
            "We may request access or permission to track location-based information from your mobile device, either continuously or while you are using our mobile application(s), to provide certain location-based services. If you wish to change our access or permissions, you may do so in your device's settings."
          )}
          {bulletPointText(
            "Mobile Device Access.",
            "We may request access or permission to certain features from your mobile device, including your mobile device's camera, storage, calendar, contacts, and other features. If you wish to change our access or permissions, you may do so in your device's settings."
          )}
          {bulletPointText(
            "Mobile Device Data.",
            "We automatically collect device information (such as your mobile device ID, model, and manufacturer), operating system, version information, and system configuration information, device and application identification numbers, browser type and version, Internet service provider and/or mobile carrier."
          )}
          {bulletPointText(
            "Push Notifications.",
            "We may request to send you push notifications regarding your account or certain features of the application(s). If you wish to opt out from receiving these types of communications, you may turn them off in your device's settings."
          )}
          
          <p className="text-white text-sm leading-relaxed my-4">
            This information is primarily needed to maintain the security and operation of our application(s), for troubleshooting, and for our internal analytics and reporting purposes.
          </p>
          
          <p className="text-white text-sm leading-relaxed mb-4">
            All personal information that you provide to us must be true, complete, and accurate, and you must notify us of any changes to such personal information.
          </p>
          
          <h3 className="text-white font-bold text-sm mb-2">
            Information automatically collected
          </h3>
          
          <p className="text-white text-sm italic mb-2">
            <span className="font-bold">In Short: </span>
            Some information — such as your Internet Protocol (IP) address and/or browser and device characteristics — is collected automatically when you visit our Services.
          </p>
          
          <p className="text-white text-sm leading-relaxed mb-2">
            We automatically collect certain information when you visit, use, or navigate the Services. This information does not reveal your specific identity (like your name or contact information) but may include device and usage information, such as your IP address, browser and device characteristics, operating system, language preferences, referring URLs, device name, country, location, information about how and when you use our Services, and other technical information. This information is primarily needed to maintain the security and operation of our Services, and for our internal analytics and reporting purposes.
          </p>
          
          <p className="text-white text-sm leading-relaxed mb-2">
            Like many businesses, we also collect information through cookies and similar technologies.
          </p>
          
          <p className="text-white text-sm leading-relaxed mb-2">
            The information we collect includes:
          </p>
          
          {bulletPointText(
            "Log and Usage Data",
            "This includes service-related, diagnostic, usage, and performance information such as your IP address, device information, browser type, and details about your activity."
          )}
          {bulletPointText(
            "Device Data",
            "We collect information about the device you're using such as IP address, device identification numbers, location, browser type, and more."
          )}
          {bulletPointText(
            "Location Data",
            "We collect data about your device's location, which could be either precise or imprecise depending on your device's settings. You can opt-out by disabling location services on your device."
          )}
        </div>

        {/* Section 2 */}
        <div ref={section2Ref} className="my-8">
          <h2 className="text-white font-bold text-lg mb-4">
            2. HOW DO WE PROCESS YOUR INFORMATION?
          </h2>
          
          <p className="text-white text-sm italic mb-4">
            <span className="font-bold">In Short: </span>
            We process your information to provide, improve, and administer our Services, communicate with you, for security and fraud prevention, and to comply with law. We may also process your information for other purposes with your consent.
          </p>
          
          <p className="text-white text-sm font-bold mb-2">
            We process your personal information for a variety of reasons, depending on how you interact with our Services, including:
          </p>
          
          {bulletPointText(
            "To facilitate account creation and authentication and otherwise manage user accounts.",
            "We may process your information so you can create and log in to your account, as well as keep your account in working order."
          )}
          {bulletPointText(
            "To deliver and facilitate delivery of services to the user.",
            "We may process your information to provide you with the requested service."
          )}
          {bulletPointText(
            "To respond to user inquiries/offer support to users.",
            "We may process your information to respond to your inquiries and solve any potential issues you might have with the requested service."
          )}
          {bulletPointText(
            "To fulfill and manage your orders.",
            "We may process your information to fulfill and manage your orders, payments, returns, and exchanges made through the Services."
          )}
          {bulletPointText(
            "To enable user-to-user communications.",
            "We may process your information if you choose to use any of our offerings that allow for communication with another user."
          )}
          {bulletPointText(
            "To evaluate and improve our Services, products, marketing, and your experience.",
            "We may process your information when we believe it is necessary to identify usage trends, determine the effectiveness of our promotional campaigns, and to evaluate and improve our Services, products, marketing, and your experience."
          )}
          {bulletPointText(
            "To identify usage trends.",
            "We may process information about how you use our Services to better understand how they are being used so we can improve them."
          )}
        </div>

        {/* Section 3 */}
        <div ref={section3Ref} className="my-8">
          <h2 className="text-white font-bold text-lg mb-4">
            3. WHEN AND WITH WHOM DO WE SHARE YOUR PERSONAL INFORMATION?
          </h2>
          
          <p className="text-white text-sm italic mb-4">
            <span className="font-bold">In Short: </span>
            We may share information in specific situations described in this section and/or with the following third parties.
          </p>
          
          <p className="text-white text-sm font-bold mb-2">
            We may need to share your personal information in the following situations:
          </p>
          
          {bulletPointText(
            "Business Transfers.",
            "We may share or transfer your information in connection with, or during negotiations of, any merger, sale of company assets, financing, or acquisition of all or a portion of our business to another company."
          )}
          {bulletPointText(
            "When we use Google Maps Platform APIs.",
            "We may share your information with certain Google Maps Platform APIs (e.g., Google Maps API, Places API). We obtain and store on your device ('cache') your location for one (1) month. You may revoke your consent anytime by contacting us."
          )}
          {bulletPointText(
            "Affiliates.",
            "We may share your information with our affiliates, in which case we will require those affiliates to honor this privacy notice."
          )}
          {bulletPointText(
            "Other Users.",
            "When you share personal information (for example, by posting comments, contributions, or other content to the Services) or otherwise interact with public areas of the Services, such personal information may be viewed by all users and may be publicly made available outside the Services in perpetuity."
          )}
          {bulletPointText(
            "Offer Wall.",
            "Our application(s) may display a third-party hosted 'offer wall'. Such an offer wall allows third-party advertisers to offer virtual currency, gifts, or other items to users in return for the acceptance and completion of an advertisement offer."
          )}
        </div>

        {/* Section 4 */}
        <div ref={section4Ref} className="my-8">
          <h2 className="text-white font-bold text-lg mb-4">
            4. DO WE USE COOKIES AND OTHER TRACKING TECHNOLOGIES?
          </h2>
          
          <p className="text-white text-sm italic mb-4">
            <span className="font-bold">In Short: </span>
            We may use cookies tracking technologies to collect and store your information.
          </p>
          
          <p className="text-white text-sm leading-relaxed">
            We may use cookies and similar tracking technologies (like web beacons and pixels) to access or store information. Specific information about how we use such technologies and how you can refuse certain cookies is set out in our Cookie Notice.
          </p>
        </div>

        {/* Section 5 */}
        <div ref={section5Ref} className="my-8">
          <h2 className="text-white font-bold text-lg mb-4">
            5. HOW LONG DO WE KEEP YOUR INFORMATION?
          </h2>
          
          <p className="text-white text-sm italic mb-4">
            <span className="font-bold">In Short: </span>
            We keep your information for as long as necessary to fulfill the purposes outlined in this privacy notice unless otherwise required by law.
          </p>
          
          <p className="text-white text-sm leading-relaxed mb-4">
            We will only keep your personal information for as long as it is necessary for the purposes set out in this privacy notice, unless a longer retention period is required or permitted by law (such as tax, accounting, or other legal requirements). No purpose in this notice will require us keeping your personal information for longer than two (2) months past the termination of the user&apos;s account.
          </p>
          
          <p className="text-white text-sm leading-relaxed">
            When we have no ongoing legitimate business need to process your personal information, we will either delete or anonymize such information, or, if this is not possible (for example, because your personal information has been stored in backup archives), then we will securely store your personal information and isolate it from any further processing until deletion is possible.
          </p>
        </div>

        {/* Section 6 */}
        <div ref={section6Ref} className="my-8">
          <h2 className="text-white font-bold text-lg mb-4">
            6. HOW DO WE KEEP YOUR INFORMATION SAFE?
          </h2>
          
          <p className="text-white text-sm italic mb-4">
            <span className="font-bold">In Short: </span>
            We aim to protect your personal information through a system of organizational and technical security measures.
          </p>
          
          <p className="text-white text-sm leading-relaxed">
            We have implemented appropriate and reasonable technical and organizational security measures designed to protect the security of any personal information we process. However, despite our safeguards and efforts to secure your information, no electronic transmission over the Internet or information storage technology can be guaranteed to be 100% secure, so we cannot promise or guarantee that hackers, cybercriminals, or other unauthorized third parties will not be able to defeat our security and improperly collect, access, steal, or modify your information. Although we will do our best to protect your personal information, transmission of personal information to and from our Services is at your own risk. You should only access the Services within a secure environment.
          </p>
        </div>

        {/* Section 7 */}
        <div ref={section7Ref} className="my-8">
          <h2 className="text-white font-bold text-lg mb-4">
            7. DO WE COLLECT INFORMATION FROM MINORS?
          </h2>
          
          <p className="text-white text-sm italic mb-4">
            <span className="font-bold">In Short: </span>
            We do not knowingly collect data from or market to children under 18 years of age.
          </p>
          
          <p className="text-white text-sm leading-relaxed">
            We do not knowingly solicit data from or market to children under 18 years of age. By using the Services, you represent that you are at least 18. If we learn that personal information from users less than 18 years of age has been collected, we will deactivate the account and take reasonable measures to promptly delete such data from our records. If you become aware of any data we may have collected from children under age 18, please contact us at support@nyoko.com.
          </p>
        </div>

        {/* Section 8 */}
        <div ref={section8Ref} className="my-8">
          <h2 className="text-white font-bold text-lg mb-4">
            8. WHAT ARE YOUR PRIVACY RIGHTS?
          </h2>
          
          <p className="text-white text-sm italic mb-4">
            <span className="font-bold">In Short: </span>
            You may review, change, or terminate your account at any time.
          </p>
          
          <p className="text-white text-sm leading-relaxed mb-4">
            If you are located in the EEA or UK and you believe we are unlawfully processing your personal information, you also have the right to complain to your{" "}
            <button
              onClick={() => openLink("https://ec.europa.eu/newsroom/article29/items/612080")}
              className="text-[#3030F1] hover:underline"
            >
              Member State data protection authority
            </button>
            {" "}or UK data protection authority.
          </p>
          
          <p className="text-white text-sm leading-relaxed mb-4">
            If you are located in Switzerland, you may contact the{" "}
            <button
              onClick={() => openLink("https://www.edoeb.admin.ch/edoeb/en/home.html")}
              className="text-[#3030F1] hover:underline"
            >
              Federal Data Protection and Information Commissioner.
            </button>
          </p>
          
          {bulletPointText(
            "Withdrawing your consent:",
            "If we are relying on your consent to process your personal information, which may be express and/or implied consent depending on the applicable law, you have the right to withdraw your consent at any time. You can withdraw your consent at any time by contacting us by using the contact details provided in the section \"HOW CAN YOU CONTACT US ABOUT THIS NOTICE?\" below."
          )}
          
          <p className="text-white text-sm leading-relaxed my-4">
            However, please note that this will not affect the lawfulness of the processing before its withdrawal nor, when applicable law allows, will it affect the processing of your personal information conducted in reliance on lawful processing grounds other than consent.
          </p>
          
          {bulletPointText(
            "Opting out of marketing and promotional communications:",
            "You can unsubscribe from our marketing and promotional communications at any time by replying \"STOP\" or \"UNSUBSCRIBE\" to the SMS messages that we send, or by contacting us using the details provided in the section \"HOW CAN YOU CONTACT US ABOUT THIS NOTICE?\" below. You will then be removed from the marketing lists. However, we may still communicate with you — for example, to send you service-related messages that are necessary for the administration and use of your account, to respond to service requests, or for other non-marketing purposes."
          )}
          
          {bulletPointText(
            "Account Information",
            "If you would at any time like to review or change the information in your account or terminate your account, you can:"
          )}
          
          {buildListItem("Log in to your account settings and update your user account.")}
          {buildListItem("Contact us using the contact information provided.")}
          {buildListItem(
            "You have the option to delete your account on your own terms by visiting the settings section of the app. Upon your request to delete your account, your account and information from our active databases will be removed. However, we may retain some information in our files to prevent fraud, troubleshoot problems, assist with any investigations, enforce our legal terms and/or comply with applicable legal requirements."
          )}
          
          <div className="my-4">
            <div className="flex items-start">
              <span className="mr-2">•</span>
              <div className="flex-1">
                <span className="text-white font-bold text-sm">Cookies and similar technologies: </span>
                <span className="text-white text-sm leading-relaxed">
                  Most Web browsers are set to accept cookies by default. If you prefer, you can usually choose to set your browser to remove cookies and to reject cookies. If you choose to remove cookies or reject cookies, this could affect certain features or services of our Services. You may also{" "}
                  <button
                    onClick={() => openLink("https://optout.aboutads.info/?c=2&lang=EN")}
                    className="text-[#3030F1] hover:underline"
                  >
                    opt out of interest-based advertising by advertisers
                  </button>
                  {" "}on our Services.
                </span>
              </div>
            </div>
          </div>
          
          <p className="text-white text-sm leading-relaxed">
            If you have questions or comments about your privacy rights, you may email us at support@nyoko.com.
          </p>
        </div>

        {/* Section 9 */}
        <div ref={section9Ref} className="my-8">
          <h2 className="text-white font-bold text-lg mb-4">
            9. CONTROLS FOR DO-NOT-TRACK FEATURES
          </h2>
          
          <p className="text-white text-sm leading-relaxed">
            Most web browsers and some mobile operating systems and mobile applications include a Do-Not-Track (&quot;DNT&quot;) feature or setting you can activate to signal your privacy preference not to have data about your online browsing activities monitored and collected. At this stage no uniform technology standard for recognizing and implementing DNT signals has been finalized. As such, we do not currently respond to DNT browser signals or any other mechanism that automatically communicates your choice not to be tracked online. If a standard for online tracking is adopted that we must follow in the future, we will inform you about that practice in a revised version of this privacy notice.
          </p>
        </div>

        {/* Section 10 */}
        <div ref={section10Ref} className="my-8">
          <h2 className="text-white font-bold text-lg mb-4">
            10. DO CALIFORNIA RESIDENTS HAVE SPECIFIC PRIVACY RIGHTS?
          </h2>
          
          <p className="text-white text-sm italic mb-4">
            <span className="font-bold">In Short: </span>
            Yes, if you are a resident of California, you are granted specific rights regarding access to your personal information.
          </p>
          
          <p className="text-white text-sm leading-relaxed mb-4">
            California Civil Code Section 1798.83, also known as the &quot;Shine The Light&quot; law, permits our users who are California residents to request and obtain from us, once a year and free of charge, information about categories of personal information (if any) we disclosed to third parties for direct marketing purposes and the names and addresses of all third parties with which we shared personal information in the immediately preceding calendar year. If you are a California resident and would like to make such a request, please submit your request in writing to us using the contact information provided below.
          </p>
          
          <p className="text-white text-sm leading-relaxed">
            If you are under 18 years of age, reside in California, and have a registered account with Services, you have the right to request removal of unwanted data that you publicly post on the Services. To request removal of such data, please contact us using the contact information provided below and include the email address associated with your account and a statement that you reside in California. We will make sure the data is not publicly displayed on the Services, but please be aware that the data may not be completely or comprehensively removed from all our systems (e.g., backups, etc.).
          </p>
        </div>

        {/* Section 11 */}
        <div ref={section11Ref} className="my-8">
          <h2 className="text-white font-bold text-lg mb-4">
            11. DO WE MAKE UPDATES TO THIS NOTICE?
          </h2>
          
          <p className="text-white text-sm italic mb-4">
            <span className="font-bold">In Short: </span>
            Yes, we will update this notice as necessary to stay compliant with relevant laws.
          </p>
          
          <p className="text-white text-sm leading-relaxed">
            We may update this privacy notice from time to time. The updated version will be indicated by an updated &quot;Revised&quot; date and the updated version will be effective as soon as it is accessible. If we make material changes to this privacy notice, we may notify you either by prominently posting a notice of such changes or by directly sending you a notification. We encourage you to review this privacy notice frequently to be informed of how we are protecting your information.
          </p>
        </div>

        {/* Section 12 */}
        <div ref={section12Ref} className="my-8">
          <h2 className="text-white font-bold text-lg mb-4">
            12. HOW CAN YOU CONTACT US ABOUT THIS NOTICE?
          </h2>
          
          <p className="text-white text-sm leading-relaxed mb-4">
            If you have questions or comments about this notice, you may email us at support@nyoko.com or by post to:
          </p>
          
          {buildListItem("Nyoko Inc")}
          {buildListItem("Doha, Qatar")}
          {buildListItem("Doha, Qatar")}
          {buildListItem("Qatar")}
        </div>

        {/* Section 13 */}
        <div ref={section13Ref} className="my-8">
          <h2 className="text-white font-bold text-lg mb-4">
            13. HOW CAN YOU REVIEW, UPDATE, OR DELETE THE DATA WE COLLECT FROM YOU?
          </h2>
          
          <p className="text-white text-sm leading-relaxed">
            Based on the applicable laws of your country, you may have the right to request access to the personal information we collect from you, change that information, or delete it. To do so, you can visit the settings section of the app where you&apos;ll find options to delete your account either temporarily or permanently. If you have any questions or need further assistance, you can also contact us at support@nyoko.com.
          </p>
        </div>
      </div>
      
      {isMobile && <BottomBar />}
    </div>
  );
}

