// Install complete game versions. An interrupted release must never replace
// a working copy. Isolate caches by path for shared static-hosting origins.
const CACHE_VERSION = 'v180';
const CACHE_TAG = 'v=180';
const scope = new URL(self.registration.scope);
const prefix = 'chalk-glory:'+scope.pathname+':';
const CACHE_NAME = prefix+CACHE_VERSION;

// Publishing adds hashes of the final files. A raw checkout also runs
// directly and checks versioned imports without requiring a build.
const coreHashes={"assets/analysis.css":"3ae61ba66ee8914217b5924339d8acad1cdf5459d42a25b53a5adfe64533fe8e","assets/apple-touch-icon.png":"11cb023d7e3989ad3aa86b3322047af12fed2cbabc1ab687942dc96362c695c6","assets/broadcast.css":"60ba5af7bb31fee965454e5fbad06cdabb420c3633237deee88dad2ee149b3f6","assets/cabinet.css":"bb871f3c385a17a942902a58e0c81466ccb32170511e31b957ec2730f10353c3","assets/calendar.css":"2c04756923010d275788857fbe175367d52af9c99ad0b181e2117f52d447fd31","assets/case.css":"3617a92c8716eeb7b70f2f13ea4ee5e12bc05972db954c6436c42414b3c155c7","assets/cast/bev_hype.webp":"d068afc2ec6009257ad196dac24efe01503c76cf1c8258d4055d59f9c9445289","assets/cast/bev_neutral.webp":"fb6cbc3eb7306f7f82e69a7cc9d13ef072e25db6dbfcfacd14db8e6550616d9f","assets/cast/bev_proud.webp":"91ce1ec12dff7b7280d76a1617d41630cf9f526e99280bc1dd6ec0cd2a1d27e3","assets/cast/bev_tease.webp":"b6f7956297a4724b9bdfae5de827cb72857e19cc0f74c16d96fbf1e9672596ae","assets/cast/kev_hype.webp":"088771932b9dd2622702839f71d35e63d9292b3bcc17e4c741c044ea885c8c21","assets/cast/kev_neutral.webp":"576e8f7879f6ab7ade48ab583382c1e0697575dfe664218d13c6d4fc754671ba","assets/cast/kev_proud.webp":"ed80e03dbb78b1ecc8c666a86d93175df86cc076558ef927450df22b3611326d","assets/cast/kev_tease.webp":"f3b96c95fa4c03debefc85bfbd78c2ae5174265b4dc067b35f082e3014323507","assets/cast/trev_hype.webp":"f605f9075637e92bb3823f27e2b2d9d19083030af9ac99e6347185e379184900","assets/cast/trev_neutral.webp":"41342e331f8482b9a0f27154c19339ec729e78304ddffe4dc80109693935942b","assets/cast/trev_proud.webp":"4f4c280523b6953f92bf8635798cbd25823bd881eab92279f2fbef91701b3919","assets/cast/trev_tease.webp":"415ff9db7a2322cd7b9ed0561b436666f46ace35bb35f4e0ecfcfcb909ba5195","assets/chalk-duel.css":"0b6a8b51c4eae2ce570b7f834432e28c41822bc0be434b5b1001f3efd968ab3b","assets/checks.css":"6e9a066f5b780cb85699742eb77dbbe562e271c0706b905da2b4274f45a53501","assets/club.css":"dcfb6aa8e100dd55edf45fd4b336ede344d7d26e69a47d1d2415a5c4e9bd1348","assets/coach.css":"64ec4ca09f07fa80d16e733514f54ba5ccd23032924cc33bc2009c4707559867","assets/coaching/three-throws.mp4":"797026167b73be7213078afe6d45c24be74d8f6d5b39f5d4b45e78868e4d3e1e","assets/commentary.css":"e54bfd8962d42e695066b6f13417d8592250cff5536303d7b2eee19ac246bf12","assets/drill-phone.css":"e60c55a30f71ef5be5c678cea5dc0f4986b8de3f2bc68b092a5cca952f74011f","assets/exhibition/ada.webp":"f83730271d0f26ef2a292df3762c713c85b3eb8d8b29e8c744142994c91f99b1","assets/exhibition/alf.webp":"501456a9c41ea4a96eb643335ad664e5a5f1e1433b0d576fa64585b1a3e18153","assets/exhibition/basil.webp":"6fe67276f9bc28bbdb1aba12d7125e5abe6a62c9dd3c7bb0345884e19c8cd722","assets/exhibition/brock.webp":"c1a85343f83fa7b4dd1c73a5fda076010f802bc2977c24f8d843c5785390c81b","assets/exhibition/chip.webp":"8b1c5be14de33c2553f7491b0204d95f0d4fa0c49fe5faae109272a07477605d","assets/exhibition/dino.webp":"0306ea004fcd2ce2c81fd4d12a30e8f7ca2c21b1040d580704098081391e43c2","assets/exhibition/dot.webp":"6e6d5465d126cd81f2e6813a507188de8ad13e9f90a0b4b662ecba6d4305c96b","assets/exhibition/eli.webp":"bd61dd59e43f5675b7da1331c4857a32ebcb488bf3dc2534408461897d43d194","assets/exhibition/ezra.webp":"299db7f783e6b81a32c05f41cca142d65dc6057ba81d78e5cc58c7402822c831","assets/exhibition/flash.webp":"720d8c6367ef3c5de657a1e5882dca98dc42645ce073c9f09f3db9661402bffc","assets/exhibition/flo.webp":"d7c347387c260ebc25107a574061cc805712b815836be4ac9283896a721b2ae0","assets/exhibition/frank.webp":"a48091bc67694e93a03e22f27c277ae037fc942d76e9396a7413de4bbae0ccc1","assets/exhibition/gauge.webp":"729bca17f78feb7a0122284b42ed5917cdfb8638a8c7774243e3e51a861210bd","assets/exhibition/gus.webp":"359a1efb4478afcdc119d5b2523757b5be3ffe8cdc1e986445f7df06d4426ccb","assets/exhibition/ice.webp":"d56be82461c65f601d74cba7c62d57171e666b3e3be4654244fa7310e6887bd6","assets/exhibition/ida.webp":"6dabfa58f328ceea06f3f8bfec1ab39e9bdd203ede252b6c94d62e780bb65877","assets/exhibition/ivy.webp":"66d1e82377e2f177ddb88f6580e1d039425ae663eb46c87d3c0d6b366401816e","assets/exhibition/joy.webp":"08e2c08123bfaa0a7b5320c616df12d0f68794a0bd10b13bc844a162d13d6d59","assets/exhibition/kit.webp":"2230240bc69dc4a01d211dd692f272ccd5b0e12e8a1372845f899e8892f9b023","assets/exhibition/len.webp":"05a2c3314de4998ddb4080fe7b61b668e3f0704e49379120cb8090f7191990cc","assets/exhibition/lex.webp":"ae607175f174ee06aeb26a289e536fcbf0ebb920029e8f3debf96c4b195ef850","assets/exhibition/marge.webp":"f915c67f1fb0a87b3defa9fc80989b2e7197a408fc475983ea60246ccf7be9b6","assets/exhibition/mo.webp":"2236c6f17feb0ca1803570466894726564d4c741ff0a6f027b776e3cf38c21c5","assets/exhibition/nell.webp":"982fc4dbe161fed229e4fd2200db8a958e014eb126ace62920d5b5228e278205","assets/exhibition/nora.webp":"5d19a870a48eec0aab7023e1f5c19af8c1d5bf849632240ec8e8210d7d170a12","assets/exhibition/pat.webp":"f1c9650cc65e0f577443f0caf1f46e8d13affeb9762ce55f1aae9d83dd677f44","assets/exhibition/pearl.webp":"9c3777af8f98a115cc0b5996107256a00ed173a2b7ca7f113319cb5596a92c3f","assets/exhibition/pip.webp":"682cc0c3fd83aaca32a3947a74a78addf0354205dbeb776d4382425f1ccfdbd0","assets/exhibition/raf.webp":"d7e1ab59428dd00341c22054baf72103a37b5c5a5ecce535b807b0e511609607","assets/exhibition/reg.webp":"f55299f6d49f0215f51fc987c80fcc084cad818489c0831ba3cf846bb757648b","assets/exhibition/remy.webp":"7b59fc6db68f88eb86abdd6a42c53a9be5a5cd54f6a2a4ce6d1873712c2c3808","assets/exhibition/rhea.webp":"109632f4d68f8c9d519b909033abf94574701ad060a4ea705bf762b91963e443","assets/exhibition/riff.webp":"39ef4ab0f36901f9eaeabbdbffdee54000a42f4667dbc53a8ae7c2a158c122c2","assets/exhibition/rory.webp":"af49561e89230d6291b0afba05220d70f3eb1add4e4a56fb79920dd61b5ab947","assets/exhibition/sal.webp":"57e7f2d4f1114019675c05dad5dca41916f54683326aaa9d3fbcf94f34f6a6a9","assets/exhibition/sid.webp":"368ab6806e5dc9ded7e0e89550edb113bba013de8cd2c1ca68a9778a9fc801d9","assets/exhibition/silk.webp":"eab647766d327abf2f4f474b155589304905d90bb30313981bfdf8383be08d7c","assets/exhibition/stan.webp":"d2a00ae0ec951a68a0d1b14fdef5bc87b80edc79b4fa71e59d2472dcf7af6eb5","assets/exhibition/tess.webp":"2ec6d14ecce0067e7c761ab1df2529f8d28bc431067b7ad5441baf8ac460096f","assets/exhibition/vera.webp":"ad5e0486ef6377ff0690a35b4e15a30d60712dd9b08a1b52732544eb6bb262aa","assets/exhibition/vito.webp":"a48a89c6cbf901304ba3a6e216b43c35bdc8bf58df2811de6649283f958544ea","assets/exhibition/zap.webp":"1836b077c2574868116d295353d5f86ad8017f94898873b4ad23ec81eba22d1a","assets/favicon.svg":"e26715a989a50206b8c28c0581577c686ebc8355cf0f09d86701a124dcba4798","assets/film-room.css":"0c6ca384f2184ae12ebc841a1a1734fa35e8c93780f1b5d9de3840f185a2a7f1","assets/finish-class.css":"6f46ffaedfe89fdddf6a4419189f4b9b1b66de8d60a1e4d4da87155dffe5f278","assets/finish.css":"b2b852d629790921c0a8c705091c505d1fa80d65d919efe0b16ef2d02d91f293","assets/first-visit.css":"eb05c76b77f671085dfa4de4723faccd812c48c30d9f36aea4f1435aa866fb96","assets/foyer.css":"78eaec30151896ee068dcbf393909d26739d16ad74088980b6ab43ef49a9ea59","assets/gear.css":"054f645d31111bb2477da1379793073b06cfa286443117fe61fbc1c08b443ec6","assets/hold.css":"3d7fc05f93e3db74b9b9b9683306591f4fecda59edc4fe1e31cceb09dc3a5ca8","assets/home-board.css":"f06d5b3444e90dc8d95d56606bf7e396fa07ef9ad852f3ad45bf6044672dd6c7","assets/home-spot.css":"d72d14a036752714c0dbd89252267632491fd165b7327e8c78a1a6e2db15bb8e","assets/icon-192.png":"96a6f19c7c75d4eff08854aa49740e251ad110b52111ee9d1b3631eda122d043","assets/icon-512.png":"0a1f555788278afee5da29964116f9c3b8b749d11ddf1c7bdc3dfe4d7203f68c","assets/lie.css":"a300d8b57f0a07e7793ff81347b569dd3fea35ada5fa6acc782e7c65374549a1","assets/locker.css":"8f8416776d2fa6add4148ac55baf2b8bda733cb7a1b8114844d359b3b942690d","assets/match.css":"8409cede402cd719ae22f41df643184709b2e19935ae64f9c925ce6b078a5524","assets/matchroom.css":"efe0da751e67293179884cc8f2a0682c7b28046bac2174f65048ae4dd81a168e","assets/matchroom/anton.woff2":"d0fa07ff63dd60cbc0e2f58e29c802dca2a5ae0276c999f59c6111ab7bbaec3b","assets/matchroom/arena.webp":"45ab1d864d1e5fde2bd5305b345297022986b5bd160d10034c9f7dc66530037b","assets/matchroom/ballroom.webp":"64088942b784e5b7c4b23e38750d480f2abd8b307d4fc39ea10af3cfe7a66d75","assets/matchroom/barlow-condensed.woff2":"3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8","assets/matchroom/blackpool.webp":"f5ce47fe14b554c22099afcee5d2ecc33ef62c86e963ac3580a9fc3db7ea8bd0","assets/matchroom/boards.webp":"b8265c2e5388ea5014eab086a49e621dbf8abebf37305ae3532d79525c5d2852","assets/matchroom/booth/gallery.webp":"358ce84c73eda9726e531adc0697a63e8a2617605749ae4493f8879c83f0d215","assets/matchroom/booth/pair.webp":"77c59b18b76d6bf70c6e4136b96aa9c39466b0298a2e0b22e196e1e087cb2faa","assets/matchroom/case.webp":"42cded46b4772c623130321386cb60faa0695c62b1bb3b6e64ca0139c61acb2a","assets/matchroom/caveat.woff2":"891951df5e8b5b0f0bc760d31375405e795c666b5add70437de12d4a6482b33f","assets/matchroom/club.webp":"a77ad27539b57542e7941703a8d6fc98c18ecc1c0261b839ab5fb15c0269d734","assets/matchroom/coast.webp":"69917fd510a4fa1b1c0c98a361705d9624267f03bf809b02e2ea204e88bab9aa","assets/matchroom/copper.webp":"804cfa7bd00580958f4792f366bbe6dbdbae85a2aa46e9b5f9a75abb8790a0ad","assets/matchroom/entrance.webp":"b21c88271dff77161f92ffd105cee1329ca17f78a9dbc141d59cc9e931a70139","assets/matchroom/europe.webp":"a821110403d96275bca4285c9f6d4a792a8822f8089132fbb343c87867ebb498","assets/matchroom/film-comeback.webp":"9beb5f63ac6834af86c728f10a72a55494b8a3d743c9f6b05faf96f31b443c9b","assets/matchroom/film-nine.webp":"b498c12a1465762c5f5819fc8565fec677d8ec5be9fbf69802abe44d7b03b355","assets/matchroom/film-wire.webp":"74e9de25f9c576fdfaf7504f4c194c21144962b48b376005fdac0f72b2efa6ae","assets/matchroom/flight.webp":"49b13d29dd1a9afe21f219f11a9e45207669c7e8bc8bc364b1d489ca56535c8b","assets/matchroom/fraunces.woff2":"0c1f61f79bbc1ee1676e9e84cc062066b4ec64ed48d29b9a18526da5aeab245b","assets/matchroom/gallery.webp":"71a97bf3f34f7e8352219e656c01fae16bfac2c8910ad9ae98c50f4cab437c54","assets/matchroom/grandstand.webp":"c3f71ff826d37419e2db9e6226d1a2244c4e3ed54751c4d1aea7938158ee8403","assets/matchroom/home.webp":"af3232b0b96920df43c63df22931165a92355f639f959f41963f668f69e9cb25","assets/matchroom/honours.webp":"7a5d040ade73a16196148cba2292ccfdfe53a326eaaf85550eeec3702a4a8890","assets/matchroom/jetbrains-mono.woff2":"18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e","assets/matchroom/league.webp":"294f3f14666f9caaf47a325c6244a233d085ad12226be0222afbd21fb1560e35","assets/matchroom/manrope.woff2":"8c2def024c1bf31aacf3624ae3c4d701269b4ec3dc765c04830839f0d36b2d9e","assets/matchroom/marquee.webp":"9c59f241a2a65049d4faad37f348a952af305dab7312279d124cdd0de36aa4ab","assets/matchroom/masters.webp":"31151940e0b3de8e0463e65330c1725b86c6d33fa156f20926dbd9f215044855","assets/matchroom/medals.webp":"79eaf95d3d23521e6fb51791393b78b474583895b472a8ae49b6c9cb2e5e1731","assets/matchroom/palace.webp":"f6c1a4a5dc66cb9b3beedc59297dba40f693a547bdd19aff6cf3109d5a1995fc","assets/matchroom/pavilion.webp":"d1aaf86b47af1480ae881f49b3b6349e31694f583cea5799922a5ecf7a4805ac","assets/matchroom/podium.webp":"31ec83d6d7c06d429b8afbc66f49104a053547a1354b4c464905f0c6f4c836af","assets/matchroom/showtime.webp":"12b35fcacd114b7d35cfeba8784b33e762f0528a9f302c7cec63d709c7073878","assets/matchroom/skytower.webp":"20e6c1f62fa134772da96e6ed4811d20bb7bbb871bfd1f1aaf0d20f73e4d6dd5","assets/matchroom/snug.webp":"0cbd7b3e0150a4f503a31c2c72f3e1cf6b38974c610ff8f1c84bd22e59c51aa0","assets/matchroom/social.webp":"48d913a93e49b600be900942781db40626be8b185d45fabb16d2ff8aacc9e2e8","assets/matchroom/spares.webp":"7b8bba4def9029bae9a3b83cec1e74fc3bd75e7d81fe0eacc8bcbd4d9064043e","assets/matchroom/sunday.webp":"cf84bdc1687d3930e2f05e29637fec28bf2ddce35aa4902309ea9aa3dc7cfb1a","assets/matchroom/terrace.mp3":"e50ca0ae765715dee84100b55895ceddcd77741c32c10610f20b162973c5caf2","assets/matchroom/tokyo.webp":"d2537c74b4660ef8a964fb74d899ad231f63d0fa8f1b3b59b2d505dbbaa7a36a","assets/matchroom/tour.webp":"72ebd2ebab0f5f8c3df1fe632779fe319fa4c66df3dcc58ba50ac00292365be1","assets/matchroom/trophy.webp":"56226ce4c60e86c19db65c62e3cd5553fb6f9296b106c1e679b6c255bf255d4e","assets/matchroom/vegas.webp":"6de02144579811b612cfb068fd56efbbef2f5049c0a91314177149b8a4646b0e","assets/matchroom/walnut.webp":"133237ecea40688500d6b1382f93bd7d236a9a5ed0261d422769215d5256b8ec","assets/music/a1_east_end_rhodes.mp3":"2912fa9f7f01dc644b1b45e42b5ceadef72a69fcd8813eb68a61f1229f219fc8","assets/music/a2_velvet_b3_soul.mp3":"4e90ff6f7d3f2086bda92dfa616ca38792387c8752f8c406e7ea0a5928d2b8cc","assets/music/ambience/crowd.mp3":"f84daa9f8b206b66032ff58776f04cc16e6e8d0a8ce0b5d15d94a9a6af8533ed","assets/music/ambience/pub_ally_pally.mp3":"637f6099e59b4a641dd425fca1232a9d0e1621fb6bd7efa9e636596225c26f46","assets/music/ambience/pub_boozer.mp3":"e9c2d11ea452a4e9652eaa402d817e8d540217fad7f51da9e7dc886fbfc71d7e","assets/music/ambience/pub_league.mp3":"c9cdd95de0fcc8b3ac133bf0dc3eb16b8039e2637c736ccff75ce6d4a16ba859","assets/music/ambience/pub_sunday.mp3":"fe4394c58237ff8f68e60943003638f609739816825b49dddc5834dd97ff1d21","assets/music/b1_sunday_acoustic.mp3":"49742feabd4507a03af8d17d5367850821380fce2f05080f6fced80c02b9414b","assets/music/b2_mile_end_twotone.mp3":"499ddf222c8ec4a66c8b412745cd7b52e24eb65ce5dde4c37e1ed0c66e8152a4","assets/music/c1_velvet_80s_juke.mp3":"6cf0dfc33dbca0ef8c8fcc20a1606b45c206ef0177461dd401c78de6edc0a614","assets/music/c2_ally_pally_walkon.mp3":"b03dba7100ac07583c363bd02fc026c313031e8b5a591d035e47726bbe4f7653","assets/navigation.css":"bc078c5f624b359cffd687889d0f15c3f9a6741cd712892374ec8b2ca9eba308","assets/nights.css":"d7e5917531589f5dd9a77293e7ca25028088096ea08db84b980d9e966b0056f1","assets/oche-view.css":"83f923f2e66347ee780087815f787fc0da92befe9379ef0785e5c1a1b75cb8b3","assets/oche.css":"87cccb45c0e36e8496cd4e828f0f9dea42f9f58ac2fe90ce2c1db7a0d7597aac","assets/pad.css":"fcf7a7a000500d1cfb16f2c3282068294d63067ed6b77e783549f5026dd5c865","assets/play-miss.css":"06c4f376cebf5f4bda6e265ff1f58a5ac2202dade3e597b7af2df18632ce25a1","assets/players.css":"505549f40de9dc94df67c528cccea60fb490387fe61ae4dade2420c362aad77a","assets/players/dot.webp":"9f40902b35cd3b47b31ef70fec7141324dcb648cba99a4cb2f1eb6c2f9216c14","assets/players/lineup-01.webp":"423017db692acf1f3701ff4fd174d22c417d8a20979007b9e6816880023ab19b","assets/players/lineup-02.webp":"2b20920d0221e3fdee0bb499ee6b3931d32e0dd248e67c7fb4796396fbf19356","assets/players/lineup-03.webp":"da12404f5be42b2f2c41758cd16c81bc7cf311b56719784506e7c7a78352f206","assets/players/lineup-04.webp":"8e337f62b8e45864e2a269076fb50890bf768d98b91a0721b1019e3aae725983","assets/players/lineup-05.webp":"da27b488acac6ecc60eeb7f6f0662751306bc7d5900e141126251e0c10e64248","assets/players/lineup-06.webp":"c2e7bc04d93a2729ddd1c461dba06962b360025d35bcccc9605c2a4f376dae06","assets/players/lineup-07.webp":"e3d6217e06279eeb31f18399d2b28b6b77ac0dfcad970a635b3b00299a9f90fa","assets/players/lineup-08.webp":"71747bdd5921de1d5df2f73b1fb94f53e8c33f7b289c02639222e26cdee13e1b","assets/players/lineup-09.webp":"aa2478b37908144b932eb6778a3b5aca0dd12b93e2fd1983e216b300e69c0c5c","assets/players/lineup-10.webp":"41b3141d1efc68ac798bbbc67a699dd265bef2ac25aaf2668af600556553833f","assets/players/lineup-11.webp":"53a0ef4c5cd29fe9a65746b98aa0e365eec921e4f4885102519c1db2442210a0","assets/pocket.css":"620f4ac92c91d00d21d6ab5745bf84de69d3060d130b4bbfced9f6b7fd3f09ab","assets/range.css":"95cd1aa282596ae4e043328e5430a345b48635122543c276f4cb9668b996efb6","assets/rivals/big_dave.webp":"1f712abceb24cc8a12d5d32bd24edc862fa31ef265deef5c8239294db5357041","assets/rivals/nervy_nigel.webp":"04c1944c2750b55be572bcb3e509783e16ad989eb34ec99b2e1b018d7f0987af","assets/rivals/pub_shark.webp":"7096d8a5679ed48e45ad683a57988684fecb9805b0ffb00dfddcffcd367a8bc0","assets/rivals/steady_eddie.webp":"fe8a913b5c50d09910bd4bb0d0a5fc9a0aee93dce6589920cdd899f3350b5d76","assets/rivals/treble_hunter.webp":"05efdee9ea1db6b493c386043ecbbbd5d48bb528a7c71d07d4e1f13585c67dd4","assets/route-book.css":"e2ac621730b46ddd7f45b8f666f3d90a110026411de2c8385ce8343ed6041c31","assets/scorer.css":"8e3eddaf4db0c5ad49c15a80eb936fedc3b5f36a52ecc8c68e1803ec8603227e","assets/scouting.css":"2cf6910e46094e360f904336520125c353860a60c30fabac606e1676dc1a6def","assets/season.css":"92a790733da93a7dd4345e91b0e5e0b1501e50792edbc0b0602c98c7b4d2bd7a","assets/stance.css":"bdaa30454f02930b7f88a02abca6d89f08d322265232fd338bc31a523752a85e","assets/tour.css":"8755fc63e261772e715bd450c99369963f8fb1687343b7b3e6891be380399908","assets/treble-table.css":"b8b4dcb5627ff8a563eabcbc3dfa3c28a4674f28fc5426c88901fe198d2bbe53","assets/twenty.css":"a290f2260380b8a6d3d01b3ea384e9bcbbff610ec063a023bf7a49b20a65229d","assets/voice-digests.json":"be935a1f3163f8febe1e9a606998dc642c3c8da4ecdc3ea72fac8d4eb439816e","assets/walk.css":"edb2eb179cb7e084b1f368f3d5bd1d629acec563aaa51313e5a3de1521c9bcb2","assets/wire-call.css":"9f1c0c9661d6b12972bdef1e9d806fe63049bf01694be2a0056b13e4414efcf1","manifest.webmanifest":"4addd9637aee13d356aae333cb70faabcde692f2b8e151c06799e7b8e632221e","src/audio/broadcast.mjs":"76412ec4dc6fee99784d33ab55f9b2afc7537e339a3fd03804697f9001b5a76c","src/audio/mix.mjs":"cf65838933076a6f58ff5d66a970552d55311c4bff53fcaecec198e55fb63bc4","src/audio/room.mjs":"b2c6cee518f17a039cf254ce84c076986874b3778cb58644cc5773de364f7736","src/audio/voices.mjs":"8962db617c8bda115a66de7ef2ec1103a03a0cf462ab52d5655c1b58a19f5741","src/bots.mjs":"abdb40ebbac8dc110b29cfd2aedd47e2b6779989693e9f4b7b1e3af98daddb7c","src/engine.mjs":"2bf5432e8e216baeb68cdcd5cf8eec952afbbb7043ab833eef9887585d263bea","src/game/academy.mjs":"288a68b58168dcc3ec7c5f681f10f22570a28e6bab2dd6d6eb214d0d02450030","src/game/actions.mjs":"2b74dfbf11dcaceb764985f0ee94e7b728611b86024eb49d68295b3864d0089c","src/game/black-white.mjs":"9a11757bc38d814a82d2237ac09cb28329d83bffc28c876205c174644ad76272","src/game/board-advice.mjs":"94d4a7df5d6adb1b626d64a39868f530d0b69ee78032fdc3cb24435112171d7b","src/game/board-five.mjs":"5fe132d115f52b639fd6a0e80887efc74625943a00e959ea374a1be36daaa998","src/game/board-handoff.mjs":"d128ee22540a6119d9092a4bdce595b3fa8c30ed041fde9c9467bdcd503bb4f4","src/game/board-routines.mjs":"19e2fc852e932f87852b3f435836a6a06e0f2d91fe3a4efd575e2b192e962577","src/game/board-tracker.mjs":"a7c2f005170c76873615e7a2b486670716d432c47d96d59396a4f23a932201f1","src/game/calls.mjs":"098792a6a90e66629e8535e95d6a49d5604bec07d31e518dcbc2e91c329d4621","src/game/campaign.mjs":"579accf4924f52a80a12b69a6217eb1d826a499d564b1948de0cbad22dd0f226","src/game/chalk-duel.mjs":"8bcf396a5b060cf588890ce538ee19ca04e215fcf8a5966975218829e3f7127f","src/game/chase.mjs":"9e80c590e3cd78ed051d9aaf98676f9e91654068c3aa21a4ba7a8ab91640f5b2","src/game/circuit.mjs":"df0ae5a54af17fc489cd24cc94684d6018e4264cc4bd0e53de5eb0f7e6e10a00","src/game/closing-beds.mjs":"7a910730ed575bf811b14b079764e3b85263777b36edfdad21bc66388607fcfa","src/game/coach-routines.mjs":"ffb2d2e6587116c6ededbe62fd7e3c4add693464d3c8b18b5e3ecf412adb1e66","src/game/coach-tape.mjs":"359591e5a0bfbfb8a67fb4cfda4f5cf7143d2c932c9c85ad271a7db14ee6fc64","src/game/comeback.mjs":"43df5b3b9562adb9f5dd861b728df3d4e5a2d1a6b72d6cdc7491e25711fa416d","src/game/commentary.mjs":"a23df6809524fa70352b989ab4d6a8c277f53a0519c86285fcc05b8aab9bfb72","src/game/config.mjs":"21b97870c84a20823ca253520c59a7b6367c6d352f2ee09636223c732494cb68","src/game/delivery.mjs":"64a7df0ba54071d330c15d20e0f19873783c9630fb4bf2616b6c0641e9ae9b30","src/game/draws.mjs":"a818e6c59e484455e85c0c45c8fe8536a00d28357a250829621a1774c44340f7","src/game/drill-book.mjs":"17e92f794bc373730266156e38465486205ee85e0965531a9ef76495712db420","src/game/drill-checkout.mjs":"23ad0c702425e8cf68fd1f1b9b6b3ee8c88b7318217d76b5b7181ac3b8f0b322","src/game/drill-clock.mjs":"c3e8be7ee0ae4adbb6605e6bf4d9dba044f5739b2637e0439a25c42b7b3e8ab9","src/game/drill-courses.mjs":"e17f94407b11ec0dc2ac47c811a0b9db0cb3a8c8e5fcb772f105e9a291daa8c8","src/game/drill-doubles.mjs":"d67f78f6229250c0b1106ad6ef6d1ded0fad57a8570b34d83fd9e1aab278f34b","src/game/drill-events.mjs":"01a929e61f69aeeedc14e1a2954b187b4edfbaa64ac02a3b82731cbebf39a3cf","src/game/drill-finish.mjs":"c631646c71448e6ea7adf7e9e1afd78247b4c0d3ef1ad32c79061ad5f41e309a","src/game/drill-grid.mjs":"a3bf0a77c0a57bbcf1919f128bab1ef9601af5b970d3d8c8eb64f5918406d12e","src/game/drill-library.mjs":"9f1ae4243576cd40e2736e61395215648af27fbe4e2913f3550da3b8d0dc6595","src/game/drill-metrics.mjs":"e184d29dca98bba12696899fdf46e3b79c5452468d4c61dbd2020b3c6b0321dd","src/game/drill-partner.mjs":"4a34eafcaffc49a9c228b1052ee47ec06a9f193ef4bc45da0f09b8706ebaade6","src/game/drill-routes.mjs":"835e902c103f4bde4466fe08761d3aee99edbcc1644b97a1fd2d19ff15da8b3f","src/game/drill-save.mjs":"8bdf84f24e7794aba7ecf6b4f2281178db576865027ed2b7d11cb44af38569fe","src/game/drill-scoring.mjs":"ebf962c05d688c9d6e3984a4cf10aca39538dbe6e22aba61ca4afdf2222c9073","src/game/drill-session.mjs":"1eaa47dc12caab0f7f396ea3dd0a232b02cfe6338840e2fe9cf8d51dd3d530d5","src/game/entry.mjs":"75e643eee23eed197e1293068788d66bed5e0a68167da946fba45172b30f3abe","src/game/exhibition.mjs":"cd73b9552c27c882e7295c7f2cd9dceca3f3a62efa97b53ae5609929a4ee614f","src/game/festival.mjs":"3583d6f59cb5b5249b50f3a7d2ade8209b4cd018515a3b6870e5501220135dd1","src/game/field.mjs":"fc8b715952bd61ac7bd2182e6bc749ee5b67d9799cc816ec0ab0b5c720ea7999","src/game/film-geometry.mjs":"4dbebb44b6ba99acc8d1b06d72fd551e8a1bdbc5d4e8cf5895c21d4e195e8f78","src/game/film.mjs":"a04541f7dad9263f889ab496f40d1f89ffd6668cddcf2ca302b4ea2b9c6c1965","src/game/finish-course.mjs":"4663906fe3566ba7433e573eab9677ee2c655e356167a442cdcbe08d3d91363f","src/game/finish-progress.mjs":"abfec2df76b22416d50385c53fe742c17627d8acd4f7e9b0244fa95c2bf0cc34","src/game/first-visit.mjs":"98d71371c2056e17febb7d9e3a2a64e1af2d5624c37c964eaad14775f923ec1f","src/game/five-note.mjs":"b1bfdd3aa300ae5506f0969a3cefcf445e1d1f357b3f86f1bf8f91e94a7506aa","src/game/footwork.mjs":"762ad5dace1a99805d79754f94aaf14273c2b1ffbc01a98766f7907fb3720edf","src/game/form-book.mjs":"17a744dec1877cd98eb286b6b42363f95158ab31c1311f956c4dc9cffe7df38a","src/game/free-throw.mjs":"08545313cd9aabdb4ca59bc0083b2b82adff0b2954e5050dbdeaef1cee69f63d","src/game/gestures.mjs":"60b94602a12eebe4ed302e4587facf14c61e613c6920da6bddfc8e8e0a4ba7a1","src/game/grouping.mjs":"15e9748f2c51e2dfbde04b366464a13488aacecf09b0c7db3978c05633dafe5b","src/game/hold.mjs":"7deb7ad9c93000163edbf5e8f65abbdfe8aad21f7470daef38e9c891b81e9626","src/game/home-bot.mjs":"a18044793071ed0db615e62d82e0fc13f845dc641e10c7003cc8dec3bf15ffb1","src/game/home-mark.mjs":"7fee645372b020ac02c4ac6e965b9471d4496e81e9d9517a581ceed617f900af","src/game/home-save.mjs":"2bbf938893c6257b425e99f572f5c18ab9b0bc69800e6d284a47e42358125d14","src/game/houses.mjs":"bd16312e926793800046f567db668ca230d1caeb498f121fd88d846788218ec0","src/game/interval.mjs":"c9bb71af777eb8d12eac57fc857e161f5686185bd97ba4c710bc8dac6d3de14e","src/game/last-dart.mjs":"100d542a006695e047cc19fc4e804c87250ead5d4a50ebe672d8038ee9193f9c","src/game/lessons.mjs":"52e105902dca8612abb0aa5883f7fc7896acf37554854fca145daea365108b31","src/game/lie.mjs":"9a3c84458e409b48a97ab470b9b123dff0e33ece321a7d036ffe2aba4918012f","src/game/lingo.mjs":"9234fdef2d4e3fe571f212e5fc57ddfe16d95c43a2e2ec47530d60244ac6ccb6","src/game/locker.mjs":"4a2d4a02259f30cfbecbb26131dfded9ec069602030b70cac09bf4d4e8489b56","src/game/markers.mjs":"445efd9421f899fb144100f046c02579d52e48c8d0e51bc8ef45973a93e69b06","src/game/mastery.mjs":"7f61382a3fddb16c174603eae2c999d6a945fdac449d322b72e0cd8c3407fa17","src/game/match-routine.mjs":"b2aa62b7d66d984cbc1c51fb436feddbaf2fc589d24984c64a43e84e3bc333f7","src/game/nearest.mjs":"30b6beeb8eae1c279003f84b704a40b4796a37b72706e5c0c654abcc688cf4d1","src/game/orders.mjs":"8c0c72dd9e171aa1bd108841fd3121bbaa1e5490cf8fa9160cce52b4bd608dc6","src/game/pad-input.mjs":"361f44433f3809d7bff4bc4ff6eaf0f63b8f81f0aebfe4bec353166083acef66","src/game/perfect.mjs":"eabce79c37ba53f0d5d12c80db4bcb59f16888d90a3c8c0f879a46dcb92aef7a","src/game/physical.mjs":"7d44c94277e0ab11efde26d48e0976fe2e7bb8f73f08bc6f9977b548a73810ae","src/game/placement.mjs":"12dcf7c222685110a570c681d3f8558b1beb9b81d060cc69bd8842cf15831f86","src/game/play-miss.mjs":"2a817e3a47ed55c8f83e2de3275e51879231aa4c226886118c67067710d06780","src/game/practice-book.mjs":"36a394477fe716e89f96736dfbb1e2fbe4d0a7294b18d91644cebb13a513f03c","src/game/pressure-lines.mjs":"12ffc5d801b3ea0f7899d3562fdf10fd5d1f96aa3e37def7570bce736a08b43f","src/game/pressure.mjs":"4f3fc2e487c5095413ed805512f4ba691600f6ac011dbb27f9d7b373689620bf","src/game/programme.mjs":"dddf28ffd5c0d88dcd8e626427b2c2fab54c0a0e5643bfaf9136fd505e5b9c00","src/game/race.mjs":"4c075e46c2eb13ddb7d49058ec1107e08dfe599ffecc1a2b95e95a1a5ff49d53","src/game/range.mjs":"57c13f2edb220a4157c21c510efc81e66b0db79bc6d8d8ed0ee1cb1456c9889c","src/game/review.mjs":"7c2bb8f75707f6eba24394932bacf04deb949e1e5d30c1046fc8c2a124bb6027","src/game/rim-lessons.mjs":"44b0bd15b476d9468c06ca59060aa61fd7ee83fa5e694216c7f2cb496b65c5d9","src/game/rim-rounds.mjs":"68530003faa1350633333bb9d56946a808ae2147d4155a8fc8552681471e210c","src/game/rival-kit.mjs":"30acaa97ce04d384d56d3065cacc3d7a0b68249a15be9d283043cfe6eef40b61","src/game/rivalry.mjs":"ed6426fada1f5ccf8615042e693aa9fe2f4bc7484734d66a1bb6db870b53e85d","src/game/route-book.mjs":"b9894f44ecc719d233dc2dd6bdebf9c1fc46c5918d796e07c1f43612b7ebe4fa","src/game/route-guide.mjs":"e2773dd7d198562aee331540b09a19eb9546659588c49c46e17fe7f2dfc1ff6b","src/game/routine.mjs":"e1d218307a47bb91a18615c39da67ee4ec5973fef559eca099da92934ec63ef3","src/game/same-double.mjs":"ec7bb0fca9251d271e1c41426d5406de564aac7c3a45457a1a3dbafd336d7805","src/game/scorecard.mjs":"9010ba9feaa561ba27edb445c924ad0301093307a411ce6e1758220aa3be7fb7","src/game/scouts.mjs":"51d7d0384d8a8c17c86e2a5056bb398b9204f0305e0a694f6ccf68a387469d61","src/game/season.mjs":"de0718ff87ccbd17f886e4d5ae414a967ee1c3065dbcdce176bd2991e1da2c6c","src/game/splits.mjs":"388226cab853283526ab4a2f76e07bcad22c9d5a6eafb0f151cd4e50155354f2","src/game/tactics.mjs":"42149c0a67f69159a68bfaffa135437246fdd7208c3d2c648fbb8a3305e70588","src/game/tempo.mjs":"427725a3a238100552fec6d34f45f36fde79b6dcf55191d0c3bf92cbbf29cd73","src/game/throw-coach.mjs":"c610df5bc16a1ac663f67b6babe632845454a31c68ecc5390b945ae402d1e579","src/game/throw-cycle.mjs":"23f5f75a247e4e1c319a30c9e428b0dd68a51044863eb62cc11aac57bb63b3fe","src/game/transfer.mjs":"fa10045756e8123f9a1a400cf263a052f1bfb91ebbe4fe0fc3c32eeee7f0618e","src/game/treble-bridges.mjs":"99d18986604b16105698f2582ccf34e0bc2cc2c4b2164159928a8a2e26a8b31b","src/game/treble-table.mjs":"d3edccf565a6299afbb1602c9949147795a45cafaf70ee284b3a8f88c3836590","src/game/trophies.mjs":"6f31a9053dea8f8866f6b8356b5db29524cfb25b2715471979b9283c30c6dab2","src/game/visit-pace.mjs":"c336568036224fccad2229362677695548d08cdaf140aa6ef98f1a1bcdca5d26","src/game/visitors.mjs":"f94180db023a826836b8683c6b8103877a3708bb83300447d793e9bc60f25d10","src/game/wire-call.mjs":"1a0568534a1bed158972d3547dc6fc93edb82221db60c2a013927b0af28d6916","src/main.mjs":"b99589130164a78f0094b96f5be1da58a278024e64dd572b2522b48d07e40b81","src/pro-routes.mjs":"8eae5705c41ceaa0d674690b853c5234ef857e7ebceb6d4a650a0aff7726e988","src/render/anatomy.mjs":"ceac3c87821cea177b73b7ccb663e46889d7e10f16695e5c18a67eb2141e1206","src/render/atmosphere.mjs":"179d01d29079c79de128513e1683067e70e9ae947e921e4ca9252694ef09ad04","src/render/backroom.mjs":"61599d9d48bc5ac38da0678d059ee0c74b8cb21d610d3592421fa1507cb7ac22","src/render/baize.mjs":"5e1da3ab00ba4a3df46c887e13db69079c1a49f878b5968638e48a923243dea2","src/render/board-kit.mjs":"9db444e33140cbf2ee2a766520368fca74538adb8660718ddb9cb11398038e43","src/render/body-block.mjs":"c2fb0790b828e16c1f118423521a7e6d412372472b845c25365e228d5ba43d29","src/render/booth-action.mjs":"4c922a673a9a17e40de373f251efdd2633a49e9579f83e51c7a9eb2257c64603","src/render/booth-cast.mjs":"169a460be444106e346b5162c9acfab20e3f7171abde1d8d7845237bfedf85c3","src/render/booth-fits.mjs":"3765bb22b29124e7123c4ccbae98d70faf190d6aa42649b9f01d4cfec17876bb","src/render/booth-groom.mjs":"8cece726cac1706e9694c3df606a28cf490c53bc9b9933779e60dbdbf001e7f4","src/render/booth-set.mjs":"97a671f959b194e601cb56033f28fa13844b778272281127ff3cf79da8c4400d","src/render/booth.mjs":"aff71edc4cd34631003e87da5fac141a1abd7d766683c31eb9f2929684e931a3","src/render/changeover.mjs":"f9fe1c29f71fd3b0b552ab21ad698908a3b47003ca50e14700ef5c7fd06398ec","src/render/collect.mjs":"13ccf885730ff81b153d7bc2410a3528ae11038db955044291f103f0e5d267e8","src/render/dart-rig.mjs":"c97e844a6a55913748455987e30d4f4af7566cb6c351212c3ba9259f3c4131ca","src/render/decider.mjs":"4138afba6d9a54776175dcf1151f9863955b808ca9d93f629a92b1fe58949505","src/render/digits.mjs":"44a245923ad3e33245a2f1d47fa13ca422be7cb2484f0b255b011f4d48b78f4c","src/render/drape.mjs":"a0069770d079baa0e7fef7a05c02d80ebbec6a5741988ca007f28d89bb4ceea2","src/render/entrances.mjs":"a9f5e6d2ea66ddff149191085f3e2cf0e46af0485cb1e21f703821cb633083ff","src/render/face.mjs":"8eba93fe724de67e40e9048e2d857e4825f366acb9d224ba2851a6d538e3fd29","src/render/fit.mjs":"b1365323185336781894cf073bd85413ef7cc54b08c6997a489a7e1105641e6f","src/render/flight.mjs":"1c90958f902dd8ffcaa8a8897a2a1c2eda1a5f2d3f7dc5e9f0a32354424ed630","src/render/form.mjs":"ca52d0dde0d92ae078ccec21965efd31d1e6b9db481dcdac3304bf423586818c","src/render/geometry.mjs":"b126ca05bc3336c2584c5458bbc2d4dea5ace11fb788816b7f6032d80b3ea4e7","src/render/grip.mjs":"27e8bc406a2fdbbe01caef16e28fe6e7535a03f4ad8b2255b66edbee3940ed4d","src/render/groom.mjs":"6a98915592c9ef580fa10c5947f5f27efffcbdced403d94f53171b5eff37ba20","src/render/hand.mjs":"09e3caf81cb3ded39d86a63cfee7b3427de193a1343997fc89cd0fe5c7e0f932","src/render/hold-view.mjs":"c9febd1ae5cfb20b36400eaf4c781ec226bc25878514a2d5b799e8b2e5cadbed","src/render/home-ring.mjs":"6e899be55a339eea155df6db8ba43efb31122d91a2e2b17b6609050cd47e6bea","src/render/home-wall.mjs":"de5a8eaf01e16b05f9cf2389479dc37bf6a4f4ed39a8dc87b00c52b1d4d16af2","src/render/impact.mjs":"82fa49592fb8cd9fdc966a173c8ec19fce83165cc291dc613f39f43246c1a702","src/render/jersey.mjs":"8a4ab438fcf3766f62c9c8985e22f82d8a5ce8892bf4f0431cf470def412922f","src/render/keepsakes.mjs":"2b82b714538b7c656398b6e5568f7bb81028109a789ae2abf79e9104bc599074","src/render/kit-light.mjs":"1d8a40f227e1a954fe4fda9171e25e5459df4ae03f47e61710e62ae1b2510167","src/render/kit.mjs":"663d28357128b9408577ddf9ececc8f6690ef72c15fadfe3f7b1e43f8ce59486","src/render/landing-lens.mjs":"da817025e926c395853c64793595e352eb0240588979f8a9acaa878c8e965c54","src/render/lane-flight.mjs":"ea4f22f0ed1ecbe12627f531e97b3cddfea55797b8dcf4d1adb7338276c71e52","src/render/lie-camera.mjs":"81a23ecfd8395f4678f89ffa19c1a9a70e150b39460df1e4514e7f33627e033c","src/render/lighting.mjs":"4556d0c76a4a6c243078e3e377789606670bb897ab79c56614ede48f9630688d","src/render/limbs.mjs":"838fd1ca05d876e051170ddce3943776a9bb1b9633346b704cc7279b82309ad9","src/render/marker.mjs":"2d1edb11d9ccc15febbb6fe6c8e4a0d2c1daf7cddc4bc5d0ca37a01d5688887e","src/render/mini-studio.mjs":"4f8fb0813bcf28b8f4d0674176707db4d9be6d9430adc257b6f81bf286bb37d8","src/render/mounts.mjs":"2f695d00e2fd1a70862ec9a1bcae564bcabb202b5cf7e9eac0873996a071aa0e","src/render/number-ring.mjs":"f4299be841035491ef96652f70135fa9e2846b66a3621e5ec06c241481ca066a","src/render/paint.mjs":"8e8d89757f0bc0acde748583fa873ea9ea2927442ac4d27c624c926306e516a4","src/render/pavilion.mjs":"ac81afe9b9b7f60f0e93c7c8f1d79c134a293de6f1b00fe0c0c414559c18a610","src/render/persona.mjs":"3965fe7c84139b9dca097e28fa210af73467e1bb4abba06183395a2f4ce6a9e0","src/render/pinch.mjs":"aeafe675514fa7931efb3ff4dd51c356d9767ebf923d0c0e6725d58c7ffcc840","src/render/players.mjs":"59e4138350251bc7d16f967c6499704adbcc9f6c883e8da89454a18f3abb8203","src/render/posture.mjs":"aba3d6548c14ca8ed1fa9cfb4d2c1fd36ca10946d1324c2f02923859f644982d","src/render/props.mjs":"eccb9b49f5728463973452a5bcb56d9d788c92368f09af815e7079e8452147eb","src/render/quality.mjs":"9c913d3f9e8202f03157eace5de15704ee435831a432bb81a9d3292bc07bf3bb","src/render/reactions.mjs":"458f7b1cf7afc891dd3ccd351ecb97677f684a2b92e803194eea8aba4d9a60cf","src/render/respect.mjs":"fcb17e044044c1aeac3f9ed5470db08ecb49e7bfffdcddd6cad38bfd6232676d","src/render/result-lens.mjs":"717b88ece0114a76fba3b6fbcb8c1744c5b2ffa5a20dede065ec1799a79732f3","src/render/riff-hair.mjs":"72702c1a4e27654d97c2d447769cac51a9f8294eb1c27e68a9cdf31d173626a4","src/render/rival-dart.mjs":"99ca898ebfe5e59ba35eeb1f4e66f3f009e3313a7f1a5a85d4bbe9ee698f167a","src/render/runway.mjs":"951ab14d69d5a642b0b3f2c32b52c685188313951a52d3207a0a8a3db19e2b7c","src/render/scans.mjs":"7b73689420241a50a617158c95447da2ef11a2a416558da523911da72850a046","src/render/showcase.mjs":"af90112b2ab72614e1cbe944111e229b9c174458a642424945cf6ccbcc333dc6","src/render/souvenirs.mjs":"c5dc7bae2dbdecf5264b664feb4b378106d6ca31ee1bfeed68cc7689cff3564b","src/render/stroke.mjs":"c8717518b612dc0c6783256df37867a91769932a88ed382191ab62493078eab8","src/render/suspension.mjs":"5c5a7afb09652ed07069d5aa9aff0ccfd80c21e205bfcf41d7029e5b920d047f","src/render/tailor.mjs":"f485569d79df8deb8b45dc06666f45ada0c3cfb8190703236e2c6a862b85d813","src/render/terrace.mjs":"548da23b9f7654d7f95ed070103c531eb5e5eb9784a3ea3bb5163a17eeb561f5","src/render/textiles.mjs":"6441b183d6e18ca10baac6f1e9be70ae2b274cd16660c5804ce41c67c3af1c60","src/render/textures.mjs":"a7ca616bc8eea11b559646baf1848116ba1c7da7ca11996628858cc9ccacabbf","src/render/trousers.mjs":"bda67bbdfe2f1c76210f2e2b1e5c6ce4900f40206e701e963456505d5f834251","src/render/walk-on.mjs":"33b8c51baba4e3876b9bbed7c3ddb18b31db899cdf7996942a1c45ffd97f75cb","src/ui/academy-entry.mjs":"1a9597404303b5c226c2b444733a528efe2f6f329653b409dce09a00a46a53e0","src/ui/academy.mjs":"7115d40d26f34402cdcbd7779393db734e3e82664ba31b4a90d51a89686efdc7","src/ui/banter.mjs":"af0c6b7fcae4f492d898714e0ae85073b4bf2fc8d6f1735b827c807760a46a71","src/ui/board-card.mjs":"33f962443a981da1e4156558da87b69025905b38ce2475bef3e2f4fa0da2d5f6","src/ui/bulletin.mjs":"6369c0d5d0d1224598ea97fd2cafb108f37328702b26cedd16541a19b2c36991","src/ui/cabinet.mjs":"9da6650708f3af265c3dd637151fc1c550d8074862bd5cfe51793309047132b8","src/ui/call-film.mjs":"782bb9d106bcdc65fe0fa8cdce566dc6c065494c91e8ef2c896537f0b34ed5c8","src/ui/campaign.mjs":"e635e176104a858fce4d1d9a1b2439d030009cc4a621d88954583a6ff76a2dec","src/ui/cast.mjs":"51d2e50c38aa7ebe1e43c141bd024af1e9c5d19b69bde2cd7582f2fbdee10b2c","src/ui/chalk-duel.mjs":"6943f7626a409101b3f501d05e7fc88d593c8e464d0e0dee96693fec63dfc9cb","src/ui/chalker.mjs":"e027a6a589f8b9e7d205d527caf4477219cfe281ec8b067304b8c7f9248111f5","src/ui/chalkpad.mjs":"00c088ea8321c33ddbeb90bd06940a8451e38eae246ae894b8a723b315367e14","src/ui/chase-phone.mjs":"f1accc4c328c2136ab086c0d5eebf3bbfbe310619f953a820f1b737646b1816d","src/ui/club.mjs":"c0c03d365aba4847315471b1e2b826398cac13dc7a325bb5d93080f40c5ce8cd","src/ui/coach-board.mjs":"7a8dcd65a37b1f692bdbc40ea573269ca24cd2d6bf0c0f119ac2c5c1ba4e21a4","src/ui/coach-room.mjs":"a7a409987ab4357960a757947974d25a86cda923aff562e08ca04a3745259931","src/ui/collection.mjs":"e6e79b4085e2a219bef1f2633b923a274b1f40d064674c9b111b2560bd42328a","src/ui/commentary.mjs":"b3c64d0a88ad670ccb3820c5199944113e9a3cc2773711d9dcae6bfddc226081","src/ui/cover-view.mjs":"1bf3fb942e5c9c9b2dfc0cca31e596c8511891c168fc18588723959aabacc81a","src/ui/daily.mjs":"0a838c44ebad38500c38072c88e798669679773772bfd480ac84fc8b3c982da4","src/ui/diary.mjs":"dee12b9946169095eaec51ac2dc8c92337af27678e5bc1308eefe19e9efc9ab1","src/ui/drill-desk.mjs":"fe237d76cd91fef759c1cd984ab4b817b3b48f859d90ae8478d7fe11591d39e8","src/ui/drill-phone.mjs":"1708f31a2f0871cd444de26912bbb5e5527fc6b2cce32c976353253490d58bcd","src/ui/events.mjs":"317bd6db24db30371b31fcff1c0e506d6f71e1c33efbbd03849ccb04f58ab5ae","src/ui/festival.mjs":"b8578e2d17fc5471e00f5a2eedb21757d889087ad981c9bc3d75e3aa6890d101","src/ui/film-example.mjs":"74001cacaa110c205e3c20cdaa5dfc10645ea5ed4090ad72935992c64972edf3","src/ui/film-marks.mjs":"2c23c2fd0db7369054132aa1ea92153be97d4c9cf1409d108c85a0da78bd5306","src/ui/film-room.mjs":"15f1f02132d58c89a9a9b1c2b973cd34a1b27c8671ab7f1a758f20b1a7bfcde8","src/ui/film-study.mjs":"0f4903e1b7755267641a066f096c1d15973c097de390900f611b6bddbb883930","src/ui/film.mjs":"494fa3fd8e40a7a864bee432f675aca17a9a244f8098291f37ad9334610634a9","src/ui/finish-class.mjs":"d1f77fa214ed53032a29af5986431f7908b7ebe6f2f0a7ce9e2662499f2abfc8","src/ui/first-visit.mjs":"c4766597502396337f35add7c0c4bc71f932bb5d423294eec44209618d86d700","src/ui/five-board.mjs":"13f74e3ffc9ddca6b4d58be6cda9e8cdb224a8fa2dcef5b3a91742c2e4bfdbd2","src/ui/footing.mjs":"bc4e352cdeb7625b27b00c36c88f45736aa5c807d4371f6fb218c6f435b230a6","src/ui/form-book.mjs":"16bc4dd608e122b8792de8b1561e89904c5efe87ed79fcf86e2a3aa9fdce2361","src/ui/foyer.mjs":"11367db6e1b936ffebbe54c272337e00ae3001c44bb04cd1495f51f3b79d507c","src/ui/gamepad.mjs":"6ae9c48baca6370146a6a395634d9980741f37cf10ceb9ee653425f9417acc1f","src/ui/gear.mjs":"33e92d9dba786f63badc89ef7a4e5d9b1830118a79677cf6d8cc574c68c492cd","src/ui/golden44.mjs":"5f046756e037afb24db87a2f0f6d05f79b20f70d6668b6de0974e32a5e0502bc","src/ui/group.mjs":"db56322a90e3c9adba8732f13cb2998e99dae0939f96b62fcb1c4c5180b73af3","src/ui/hold.mjs":"4a1f6340ee3e08ed8db205d1c1424ba1b908a1694bdbf3278b9a8ec14b8935dc","src/ui/home-board.mjs":"e59a6bcf3325cc5a472bd36f6cd8539ad9584e02be7b72ab815d4bef9959c527","src/ui/home-spot.mjs":"d53594da15cd49dfda550f1b18792350907f1c0f952bc4609118af38e3e26ab5","src/ui/input-desk.mjs":"c5085448260ffd65bd3178d83cb3d3e81dfdfd34f8a427735cdd5536040febc7","src/ui/interval.mjs":"61b9b2f9e6fa6584b0674840aa8f36a69611db0c223f41f1fdc07bbc01b6b6e2","src/ui/lesson-guide.mjs":"a1205faf11d42652d5223c03cf10f5151429fd160e405c9ae68d10a3bf15a5aa","src/ui/lie.mjs":"b006f61787d9409ff61ebab57df82f45ea457c4f26e24ce9096bc94e633c65c7","src/ui/locker.mjs":"cb09c61fbf3c895f53928a9ca2d194d05d0ed04d73be76b0a29c480550ee00cf","src/ui/matchroom.mjs":"bfa68d4d73f040daae51bb4b17824cbc185096db745ab8452bf34112b260bab5","src/ui/optic.mjs":"156f9e37554a9bb0fa7880eeeeaae4234de61df724e71a049e4c8793719a748b","src/ui/pad-nav.mjs":"b2b564a1f2bda4de42e8d6823c2b12c8f91cc34669f58f61a79b3a756f810689","src/ui/pause.mjs":"f81dd2ac4457dc04415894b441edff06ac8fc8c830b77afadc75b25b872f864e","src/ui/perfect.mjs":"a6b3cce906ad0999b93b7c81ec31900ec84801d86c2dd382883f0251b5db74ee","src/ui/play-miss.mjs":"d2ad240220dc2e16537dbc2d2b32823f2a49d85557f208a7fdbf991597333e48","src/ui/portraits.mjs":"b9290a8e3a805094f331be51b72092a5a5ceba9818a2b017136436f6e8ac3134","src/ui/practice-phone.mjs":"87db5c5a7ba1fd4f764055d5b909f05573d6ac992fe0011cb090a02b8e9bed3f","src/ui/pub-modes.mjs":"362c69527e886d7e52d1bdc4e181e9779a8b6078f4e7e90600b38e60bae9b36f","src/ui/range.mjs":"5c237ec78350a0ec437c33cd246818ba551644d8201d7e2fb58cc84cb0723cc0","src/ui/real-oche.mjs":"a339db1ff48012251c5cd5ff84d83121665af410515d5a08afe8e2fd908a4f0b","src/ui/rehearsal.mjs":"eadfe6f01026ffe437272d33b79c5469ad8ffef5e22ebaacb3f739c4fb75efd0","src/ui/review.mjs":"316d823901232307c45621c7a8d12bc0cfa7f0db8652f5e885145ae3d5a76d40","src/ui/roster.mjs":"347c5730d28148aa6ece1eb619f47098b22af6b0997746eb6b00575026695c88","src/ui/scorecard.mjs":"4c47de6dc903d8b7f7f1f0f3c32183d5195f5f889ea7069c7af4e0fa0814c2bf","src/ui/scorer.mjs":"3156b26bea086ba4ce9442e715f87a349874cf7a4fcd4fdc3471db936519a767","src/ui/season.mjs":"42c9d2851c21ec14de5fc46679eb161326ce38132934b9c66791b0f6dde838e1","src/ui/sight.mjs":"bc981fd99ddd3cf868b09e4b40c7ee6297ba7baf2cddc3b3a96ba111f46a6220","src/ui/speaker.mjs":"b04a730a68510529696cfa56656593be71f1ba3d6a6e0b1eab92757103340431","src/ui/stage.mjs":"42256c0f89dcc1e98c86bda80722638087ec38c14be3b169c59b928ad939376d","src/ui/stance.mjs":"6e95cca7b6575ae95bc4ff8474c5ca271e7dc00b7614876dea3605a89c339cbe","src/ui/throw-film.mjs":"5f87e847c410e4efae23a9660c12e2d94429786861d4efc116d3f133bc361d33","src/ui/transfer.mjs":"f098742c536bf14013fb9a8285a8d5c2b9567ce0945b3a88926e5b6c90ead773","src/ui/treble-table.mjs":"ca010dab01abf9db643edacc5f500a63348f4959d91d14d3853bb2b544ef0fee","src/ui/trev-portrait.mjs":"2c9ac25a25a9a787b2e93184c42f17a8d20f59e1af91664fcc9bf767fe62f33d","src/ui/trophies.mjs":"7a7d2ff146ed0592209a49a8c59aae468f8050b4ceaf860f57069a218446195f","src/ui/twenty.mjs":"babcb4b4595eb4e1be01279c812e414f8144f1b44ff698232bd3fb10f1745499","src/ui/venues.mjs":"7351a43b885f0901ff363e7e5b3c20836af4697d8180bc95f467b13027c0dd4e","src/ui/view-tip.mjs":"cbed9e9d83911e7ed119e583aaf1820bf107846973b5cc96c904c56c9f040bc6","src/ui/visit-lens.mjs":"ad0f3dd8ecda4267e33a838dc2e1108be3d219d99a2b14290f46260cf70d2682","src/ui/visit.mjs":"63ea06ce582d15dbe95f50a19ecaa4a76419ff0e978fe9a77ba2f072ab8f8564","src/ui/wire-call.mjs":"e3dcc40724691048b32c90ad6d650d36b4bd3c063795e858eb7b373e3559e9cf","src/ui/world-ranking.mjs":"7ffe2fd7557a615bb04355fdee87acc0b918a13a71eab4ffb33443f2b9f24d98","vendor/three/three.module.min.mjs":"3e690ac7d180b0aadf0891bea39eec643e29e2d3e75c99b18689518665f69ba6"};
const CORE_PRECACHE_URLS = [
  './index.html',
  './oche_light.html',
  `./vendor/three/three.module.min.mjs?${CACHE_TAG}`,
  './manifest.webmanifest',
  `./assets/oche.css?${CACHE_TAG}`,
  `./assets/matchroom.css?${CACHE_TAG}`,
  `./src/game/orders.mjs?${CACHE_TAG}`,
  `./src/ui/matchroom.mjs?${CACHE_TAG}`,
  `./assets/nights.css?${CACHE_TAG}`,
  `./assets/matchroom/booth/pair.webp?${CACHE_TAG}`,
  `./assets/matchroom/booth/gallery.webp?${CACHE_TAG}`,
  `./assets/commentary.css?${CACHE_TAG}`,
  ...['ui/commentary','audio/broadcast','render/booth','render/booth-cast','render/booth-action','render/booth-fits','render/booth-groom','render/booth-set','game/calls','game/commentary','game/programme','game/draws','game/race','game/campaign','ui/campaign','ui/diary','ui/bulletin','game/throw-cycle','game/gestures','game/routine','game/footwork','ui/footing','render/board-kit','game/film','game/perfect','game/same-double','game/comeback','ui/film','ui/perfect','ui/call-film','ui/speaker','ui/visit','ui/film-study','game/circuit','game/visitors','game/tactics','game/scouts','ui/roster','ui/events','game/lingo','ui/banter','game/trophies','ui/trophies','game/season','game/scorecard','ui/scorecard','ui/season','game/festival','ui/festival'].map(k=>`./src/${k}.mjs?${CACHE_TAG}`),
  `./assets/cabinet.css?${CACHE_TAG}`,
  `./assets/season.css?${CACHE_TAG}`,
  `./src/ui/world-ranking.mjs?${CACHE_TAG}`,
  `./src/game/field.mjs?${CACHE_TAG}`,
  `./assets/calendar.css?${CACHE_TAG}`,
  `./assets/players.css?${CACHE_TAG}`,
  `./src/ui/portraits.mjs?${CACHE_TAG}`,
  `./assets/scouting.css?${CACHE_TAG}`,
  `./src/game/rivalry.mjs?${CACHE_TAG}`,
  `./src/game/pressure.mjs?${CACHE_TAG}`,
  `./src/game/pressure-lines.mjs?${CACHE_TAG}`,
  `./assets/walk.css?${CACHE_TAG}`,
  `./assets/range.css?${CACHE_TAG}`,
  `./assets/home-board.css?${CACHE_TAG}`,
  `./assets/drill-phone.css?${CACHE_TAG}`,
  `./assets/checks.css?${CACHE_TAG}`,
  `./src/game/physical.mjs?${CACHE_TAG}`,
  `./src/game/transfer.mjs?${CACHE_TAG}`,
  `./src/ui/transfer.mjs?${CACHE_TAG}`,
  `./src/game/houses.mjs?${CACHE_TAG}`,
  `./src/game/range.mjs?${CACHE_TAG}`,
  `./src/game/tempo.mjs?${CACHE_TAG}`,
  `./src/game/nearest.mjs?${CACHE_TAG}`,
  `./src/game/chase.mjs?${CACHE_TAG}`,
  `./src/game/throw-coach.mjs?${CACHE_TAG}`,
  `./src/game/coach-tape.mjs?${CACHE_TAG}`,
  `./src/game/board-routines.mjs?${CACHE_TAG}`,
  `./src/game/board-tracker.mjs?${CACHE_TAG}`,
  `./src/game/closing-beds.mjs?${CACHE_TAG}`,
  `./src/game/board-handoff.mjs?${CACHE_TAG}`,
  `./src/game/board-five.mjs?${CACHE_TAG}`,
  `./src/game/five-note.mjs?${CACHE_TAG}`,
  `./src/game/match-routine.mjs?${CACHE_TAG}`,
  `./src/game/board-advice.mjs?${CACHE_TAG}`,
  `./src/game/film-geometry.mjs?${CACHE_TAG}`,
  `./src/game/coach-routines.mjs?${CACHE_TAG}`,
  `./src/ui/chase-phone.mjs?${CACHE_TAG}`,
  `./src/ui/coach-room.mjs?${CACHE_TAG}`,
  `./src/ui/film-room.mjs?${CACHE_TAG}`,
  `./src/ui/film-example.mjs?${CACHE_TAG}`,
  './assets/coaching/three-throws.mp4',
  `./src/ui/throw-film.mjs?${CACHE_TAG}`,
  `./src/ui/film-marks.mjs?${CACHE_TAG}`,
  `./src/ui/board-card.mjs?${CACHE_TAG}`,
  `./src/ui/five-board.mjs?${CACHE_TAG}`,
  `./src/ui/coach-board.mjs?${CACHE_TAG}`,
  `./src/ui/range.mjs?${CACHE_TAG}`,
  `./src/game/home-save.mjs?${CACHE_TAG}`,
  `./src/game/drill-book.mjs?${CACHE_TAG}`,
  `./src/game/drill-checkout.mjs?${CACHE_TAG}`,
  `./src/game/drill-clock.mjs?${CACHE_TAG}`,
  `./src/game/drill-courses.mjs?${CACHE_TAG}`,
  `./src/game/drill-doubles.mjs?${CACHE_TAG}`,
  `./src/game/drill-events.mjs?${CACHE_TAG}`,
  `./src/game/drill-finish.mjs?${CACHE_TAG}`,
  `./src/game/drill-grid.mjs?${CACHE_TAG}`,
  `./src/game/drill-library.mjs?${CACHE_TAG}`,
  `./src/game/drill-metrics.mjs?${CACHE_TAG}`,
  `./src/game/drill-partner.mjs?${CACHE_TAG}`,
  `./src/game/drill-routes.mjs?${CACHE_TAG}`,
  `./src/game/drill-save.mjs?${CACHE_TAG}`,
  `./src/game/drill-scoring.mjs?${CACHE_TAG}`,
  `./src/game/drill-session.mjs?${CACHE_TAG}`,
  `./src/game/free-throw.mjs?${CACHE_TAG}`,
  `./src/game/home-bot.mjs?${CACHE_TAG}`,
  `./src/game/home-mark.mjs?${CACHE_TAG}`,
  `./src/game/black-white.mjs?${CACHE_TAG}`,
  `./src/ui/home-board.mjs?${CACHE_TAG}`,
  `./src/ui/practice-phone.mjs?${CACHE_TAG}`,
  `./src/ui/drill-desk.mjs?${CACHE_TAG}`,
  `./src/ui/drill-phone.mjs?${CACHE_TAG}`,
  `./src/render/home-ring.mjs?${CACHE_TAG}`,
  `./src/render/home-wall.mjs?${CACHE_TAG}`,
  `./src/ui/group.mjs?${CACHE_TAG}`,
  ...['film-nine','film-wire','film-comeback','boards','palace','masters','blackpool','copper','coast','europe','tokyo','vegas','case','gallery','grandstand','ballroom','skytower','social','marquee','pavilion','entrance','podium','trophy','medals','honours','tour'].map(k=>`./assets/matchroom/${k}.webp`),
  `./assets/players/lineup-01.webp?${CACHE_TAG}`,
  `./assets/players/lineup-02.webp?${CACHE_TAG}`,
  `./assets/players/lineup-03.webp?${CACHE_TAG}`,
  `./assets/players/lineup-04.webp?${CACHE_TAG}`,
  `./assets/players/lineup-05.webp?${CACHE_TAG}`,
  `./assets/players/lineup-06.webp?${CACHE_TAG}`,
  `./assets/players/lineup-07.webp?${CACHE_TAG}`,
  `./assets/players/lineup-08.webp?${CACHE_TAG}`,
  `./assets/players/lineup-09.webp?${CACHE_TAG}`,
  `./assets/players/lineup-10.webp?${CACHE_TAG}`,
  `./assets/players/lineup-11.webp?${CACHE_TAG}`,
  `./assets/players/dot.webp?${CACHE_TAG}`,
  './assets/matchroom/club.webp',
  './assets/matchroom/home.webp',
  './assets/matchroom/showtime.webp',
  `./assets/tour.css?${CACHE_TAG}`,
  `./src/game/delivery.mjs?${CACHE_TAG}`,
  `./src/game/route-guide.mjs?${CACHE_TAG}`,
  `./src/game/form-book.mjs?${CACHE_TAG}`,
  `./src/ui/form-book.mjs?${CACHE_TAG}`,
  `./assets/analysis.css?${CACHE_TAG}`,
  `./src/render/riff-hair.mjs?${CACHE_TAG}`,
  `./src/game/lie.mjs?${CACHE_TAG}`,
  `./src/game/markers.mjs?${CACHE_TAG}`,
  `./src/render/lie-camera.mjs?${CACHE_TAG}`,
  `./src/ui/lie.mjs?${CACHE_TAG}`,
  `./assets/lie.css?${CACHE_TAG}`,
  `./src/game/visit-pace.mjs?${CACHE_TAG}`,
  `./src/game/entry.mjs?${CACHE_TAG}`,
  `./assets/pad.css?${CACHE_TAG}`,
  `./src/game/pad-input.mjs?${CACHE_TAG}`,
  `./src/ui/gamepad.mjs?${CACHE_TAG}`,
  `./src/ui/pad-nav.mjs?${CACHE_TAG}`,
  `./src/ui/input-desk.mjs?${CACHE_TAG}`,
  `./src/ui/view-tip.mjs?${CACHE_TAG}`,
  `./assets/home-spot.css?${CACHE_TAG}`,
  `./src/ui/home-spot.mjs?${CACHE_TAG}`,
  `./assets/first-visit.css?${CACHE_TAG}`,
  `./src/game/first-visit.mjs?${CACHE_TAG}`,
  `./src/ui/first-visit.mjs?${CACHE_TAG}`,
  `./src/ui/stance.mjs?${CACHE_TAG}`,
  `./assets/stance.css?${CACHE_TAG}`,
  `./assets/hold.css?${CACHE_TAG}`,
  `./assets/coach.css?${CACHE_TAG}`,
  `./assets/film-room.css?${CACHE_TAG}`,
  `./src/game/hold.mjs?${CACHE_TAG}`,
  `./src/ui/hold.mjs?${CACHE_TAG}`,
  `./src/render/hold-view.mjs?${CACHE_TAG}`,
  `./assets/gear.css?${CACHE_TAG}`,
  `./src/render/kit-light.mjs?${CACHE_TAG}`,
  `./src/ui/gear.mjs?${CACHE_TAG}`,
  `./assets/route-book.css?${CACHE_TAG}`,
  `./assets/finish-class.css?${CACHE_TAG}`,
  `./src/ui/finish-class.mjs?${CACHE_TAG}`,
  `./src/game/rim-lessons.mjs?${CACHE_TAG}`,
  `./src/game/treble-bridges.mjs?${CACHE_TAG}`,
  `./src/game/finish-progress.mjs?${CACHE_TAG}`,
  `./src/game/rim-rounds.mjs?${CACHE_TAG}`,
  `./src/game/finish-course.mjs?${CACHE_TAG}`,
  `./src/ui/visit-lens.mjs?${CACHE_TAG}`,
  `./src/render/mini-studio.mjs?${CACHE_TAG}`,
  `./src/game/rival-kit.mjs?${CACHE_TAG}`,
  `./src/render/rival-dart.mjs?${CACHE_TAG}`,
  `./src/game/route-book.mjs?${CACHE_TAG}`,
  `./src/game/last-dart.mjs?${CACHE_TAG}`,
  `./src/game/practice-book.mjs?${CACHE_TAG}`,
  `./src/ui/treble-table.mjs?${CACHE_TAG}`,
  `./src/game/treble-table.mjs?${CACHE_TAG}`,
  `./assets/treble-table.css?${CACHE_TAG}`,
  `./src/ui/cover-view.mjs?${CACHE_TAG}`,
  ...['wire-call','play-miss','chalk-duel'].flatMap(id=>[
    `./src/game/${id}.mjs?${CACHE_TAG}`,
    `./src/ui/${id}.mjs?${CACHE_TAG}`,
    `./assets/${id}.css?${CACHE_TAG}`
  ]),
  `./assets/twenty.css?${CACHE_TAG}`,
  `./src/ui/twenty.mjs?${CACHE_TAG}`,
  `./src/game/placement.mjs?${CACHE_TAG}`,
  `./src/game/splits.mjs?${CACHE_TAG}`,
  `./src/game/review.mjs?${CACHE_TAG}`,
  `./src/ui/review.mjs?${CACHE_TAG}`,
  ...['game/academy','game/actions','ui/academy','ui/stage','ui/sight','game/lessons','ui/lesson-guide','ui/rehearsal','render/players','render/lane-flight','render/pavilion','render/marker','render/decider','render/changeover','render/collect','render/respect','render/baize','render/fit','render/body-block','render/drape','render/tailor','render/textiles','render/trousers','render/posture','render/walk-on','render/runway','render/anatomy','render/digits','render/form','render/face','render/scans','render/paint','render/persona','render/groom','render/limbs','render/hand','render/grip','render/pinch','render/flight','render/stroke','render/jersey','render/keepsakes','render/suspension','render/atmosphere','render/terrace','render/backroom','render/kit','render/mounts','render/props','render/souvenirs','render/entrances','render/reactions'].map(k=>`./src/${k}.mjs?${CACHE_TAG}`),
  `./src/render/result-lens.mjs?${CACHE_TAG}`,
  `./src/render/landing-lens.mjs?${CACHE_TAG}`,
  `./src/ui/optic.mjs?${CACHE_TAG}`,
  `./src/ui/cabinet.mjs?${CACHE_TAG}`,
  `./src/game/exhibition.mjs?${CACHE_TAG}`,
  ...['sal','silk','dot','flash','kit','ice','gauge','chip','rory','len','mo','nell','marge','pip','brock','ida','reg','vera','basil','ezra','dino','nora','eli','pearl','rhea','frank','gus','ada','raf','pat','stan','ivy','vito','flo','tess','alf','joy','lex','remy','zap','sid','riff'].map(k=>`./assets/exhibition/${k}.webp?${CACHE_TAG}`),
  `./assets/matchroom/sunday.webp?${CACHE_TAG}`,
  `./assets/matchroom/league.webp?${CACHE_TAG}`,
  './assets/matchroom/arena.webp',
  `./assets/matchroom/arena.webp?${CACHE_TAG}`,
  `./assets/club.css?${CACHE_TAG}`,
  `./src/ui/academy-entry.mjs?${CACHE_TAG}`,
  `./src/ui/club.mjs?${CACHE_TAG}`,
  `./src/ui/scorer.mjs?${CACHE_TAG}`,
  `./src/ui/foyer.mjs?${CACHE_TAG}`,
  './assets/matchroom/flight.webp',
  './assets/matchroom/snug.webp',
  `./assets/matchroom/snug.webp?${CACHE_TAG}`,
  ...['anton','barlow-condensed','manrope','caveat','fraunces','jetbrains-mono'].map(font => `./assets/matchroom/${font}.woff2`),
  './assets/favicon.svg',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/matchroom/spares.webp',
  './assets/matchroom/walnut.webp',
  `./assets/matchroom/walnut.webp?${CACHE_TAG}`,
  './assets/voice-digests.json',
  `./src/main.mjs?${CACHE_TAG}`,
  `./src/engine.mjs?${CACHE_TAG}`,
  `./src/pro-routes.mjs?${CACHE_TAG}`,
  `./src/bots.mjs?${CACHE_TAG}`,
  `./src/game/config.mjs?${CACHE_TAG}`,
  `./src/ui/interval.mjs?${CACHE_TAG}`,
  `./src/game/interval.mjs?${CACHE_TAG}`,
  `./src/game/locker.mjs?${CACHE_TAG}`,
  `./src/ui/locker.mjs?${CACHE_TAG}`,
  `./src/ui/venues.mjs?${CACHE_TAG}`,
  `./assets/locker.css?${CACHE_TAG}`,
  `./assets/navigation.css?${CACHE_TAG}`,
  `./assets/case.css?${CACHE_TAG}`,
  `./assets/finish.css?${CACHE_TAG}`,
  `./assets/broadcast.css?${CACHE_TAG}`,
  `./assets/foyer.css?${CACHE_TAG}`,
  `./assets/match.css?${CACHE_TAG}`,
  `./assets/scorer.css?${CACHE_TAG}`,
  `./assets/pocket.css?${CACHE_TAG}`,
  `./assets/oche-view.css?${CACHE_TAG}`,
  `./src/ui/pause.mjs?${CACHE_TAG}`,
  `./src/ui/collection.mjs?${CACHE_TAG}`,
  `./src/render/showcase.mjs?${CACHE_TAG}`,
  `./src/game/mastery.mjs?${CACHE_TAG}`,
  `./src/audio/mix.mjs?${CACHE_TAG}`,
  `./src/audio/room.mjs?${CACHE_TAG}`,
  `./assets/music/ambience/crowd.mp3?${CACHE_TAG}`,
  `./assets/matchroom/terrace.mp3?${CACHE_TAG}`,
  `./src/game/grouping.mjs?${CACHE_TAG}`,
  `./src/audio/voices.mjs?${CACHE_TAG}`,
  `./src/ui/cast.mjs?${CACHE_TAG}`,
  `./src/ui/trev-portrait.mjs?${CACHE_TAG}`,
  `./src/ui/real-oche.mjs?${CACHE_TAG}`,
  `./src/ui/daily.mjs?${CACHE_TAG}`,
  `./src/ui/chalker.mjs?${CACHE_TAG}`,
  `./src/ui/chalkpad.mjs?${CACHE_TAG}`,
  `./src/ui/golden44.mjs?${CACHE_TAG}`,
  `./src/ui/pub-modes.mjs?${CACHE_TAG}`,
  `./src/render/textures.mjs?${CACHE_TAG}`,
  `./src/render/number-ring.mjs?${CACHE_TAG}`,
  `./src/render/geometry.mjs?${CACHE_TAG}`,
  `./src/render/lighting.mjs?${CACHE_TAG}`,
  `./src/render/quality.mjs?${CACHE_TAG}`,
  `./src/render/dart-rig.mjs?${CACHE_TAG}`,
  `./src/render/impact.mjs?${CACHE_TAG}`,
  ...['trev','kev','bev'].flatMap(who => ['hype','neutral','proud','tease'].map(face => `./assets/cast/${who}_${face}.webp?${CACHE_TAG}`)),
  './assets/cast/trev_neutral.webp',
  './assets/cast/trev_proud.webp',
  './assets/cast/trev_tease.webp',
  './assets/cast/trev_hype.webp',
  './assets/cast/bev_neutral.webp',
  './assets/cast/bev_proud.webp',
  './assets/cast/bev_tease.webp',
  './assets/cast/bev_hype.webp',
  './assets/cast/kev_neutral.webp',
  './assets/cast/kev_proud.webp',
  './assets/cast/kev_tease.webp',
  './assets/cast/kev_hype.webp',
  `./assets/rivals/big_dave.webp?${CACHE_TAG}`,
  `./assets/rivals/steady_eddie.webp?${CACHE_TAG}`,
  `./assets/rivals/nervy_nigel.webp?${CACHE_TAG}`,
  `./assets/rivals/treble_hunter.webp?${CACHE_TAG}`,
  `./assets/rivals/pub_shark.webp?${CACHE_TAG}`,
  `./assets/music/a1_east_end_rhodes.mp3?${CACHE_TAG}`,
  `./assets/music/a2_velvet_b3_soul.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_ally_pally.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_boozer.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_league.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_sunday.mp3?${CACHE_TAG}`,
  `./assets/music/b1_sunday_acoustic.mp3?${CACHE_TAG}`,
  `./assets/music/b2_mile_end_twotone.mp3?${CACHE_TAG}`,
  `./assets/music/c1_velvet_80s_juke.mp3?${CACHE_TAG}`,
  `./assets/music/c2_ally_pally_walkon.mp3?${CACHE_TAG}`,
];

async function pool(list, job) {
  const queue = list.slice();
  let failure;
  async function next() {
    while (!failure&&queue.length) {
      try{await job(queue.shift());}catch(error){failure=error;}
    }
  }
  await Promise.all(Array.from({length:5}, next));
  if(failure)throw failure;
}

// Read a take once. The cache and the player receive the bytes we
// actually hashed, without holding open a second branch of the stream.
async function verifiedBytes(response,expected){
  if(!response?.ok||!expected)return null;
  const bytes=await response.arrayBuffer();
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  const hex=Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('');
  return hex===expected?bytes:null;
}
function buffered(response,body){
  const result=new Response(body,{status:response.status,statusText:response.statusText,headers:response.headers});
  // fetch already decompressed the body. Wire lengths may no longer match.
  for(const name of ['content-encoding','content-length','transfer-encoding'])result.headers.delete(name);
  return result;
}
// A brief edge failure should not cost a whole installation. Retry only
// the affected request, once. Honour backoff longer than 2s by deferring.
async function download(url){
  let response;
  try{
    response=await fetch(url,{cache:'no-cache'});
    if(![408,429,500,502,503,504].includes(response.status))return response;
  }catch(error){
    if(self.navigator?.onLine===false)throw error;
  }
  const hint=response?.headers.get('retry-after');
  const delay=hint?Number(hint)*1000:600;
  if(!Number.isFinite(delay)||delay>2000)return response;
  await new Promise(resolve=>setTimeout(resolve,Math.max(delay,250)));
  return fetch(url,{cache:'reload'});
}
async function put(cache,url,digest,prior){
  const expected=digest||coreHashes[url.slice(2).split('?')[0]];
  // A cache hit from a previous release is just a candidate. An exact
  // match avoids downloading the same artwork and music on every update.
  if(prior&&expected){
    const saved=await prior.match(url,{ignoreSearch:true});
    const bytes=await verifiedBytes(saved,expected);
    if(bytes)return cache.put(url,buffered(saved,bytes));
  }
  const response=await download(url);
  if(!response.ok||response.redirected)throw new Error('Missing game file '+url);
  const type=response.headers.get('content-type')||'';
  if(type.includes('text/html')&&!url.endsWith('.html'))throw new Error('Invalid game file '+url);
  if(expected){
    const bytes=await verifiedBytes(response,expected);
    if(!bytes)throw new Error('Incomplete game file '+url);
    return cache.put(url,buffered(response,bytes));
  }
  if(url.endsWith('.html')||url.includes('.mjs?')){
    const code=await response.text();
    const wrong=[...code.matchAll(/\.(?:mjs|css|webp|mp3)\?(v=\d+)/g)].some(m=>m[1]!==CACHE_TAG);
    if(wrong||url.endsWith('.html')&&!code.includes('src/main.mjs?'+CACHE_TAG+'"'))throw new Error('Inconsistent game version '+url);
    return cache.put(url,buffered(response,code));
  }
  await cache.put(url,response);
}
const directory='./assets/trev_voice/';
const voiceUrl=id=>directory+id+'.mp3?'+CACHE_TAG;
async function voiceBank(cache){
  return (await cache.match('./assets/voice-digests.json')).json();
}
async function olderKeys(){
  const version=key=>Number(key.slice(prefix.length+1));
  const keys=(await caches.keys()).filter(key=>key.startsWith(prefix+'v')&&version(key)<version(CACHE_NAME));
  return keys.sort((a,b)=>version(b)-version(a));
}
async function keepDownloads(cache,keys){
  if(!keys.length)return;
  const bank=await voiceBank(cache);
  const carried=new Set();
  for(const key of keys){
    const old=await caches.open(key);
    const files=(await old.keys()).map(r=>new URL(r.url)).filter(url=>url.href.startsWith(new URL(directory,scope).href));
    const ids=new Set(files.map(url=>url.pathname.split('/').pop().replace(/\.mp3$/,'')));
    // Only migrate opted-in or played files. Download a replacement
    // when an earlier recording with the same name has different bytes.
    const before=await old.match('./assets/voice-digests.json')||await old.match('./assets/trev_voice/manifest.json');
    const oldData=before?await before.json().catch(()=>null):null;
    const required=Object.keys(oldData?.clips||oldData||{}).filter(id=>Object.hasOwn(bank,id));
    const full=required.length>0&&required.every(id=>ids.has(id));
    const keep=Object.keys(bank).filter(id=>(full||ids.has(id))&&!carried.has(id));
    await pool(keep,async id=>{
      const url=voiceUrl(id);
      const prior=await old.match(url,{ignoreSearch:true});
      const bytes=await verifiedBytes(prior,bank[id]);
      if(bytes)await cache.put(url,buffered(prior,bytes));
      else await put(cache,url,bank[id]);
      carried.add(id);
    });
  }
}
// A republish with an unchanged version must never start writing into the
// running worker's cache. Old incomplete generations may be retried.
async function checkTarget(){
  const active=self.registration.active;
  if(!active||!(await caches.keys()).includes(CACHE_NAME))return;
  const tag=await new Promise(resolve=>{
    const channel=new MessageChannel();
    const timer=setTimeout(()=>{channel.port1.close();resolve(null);},3000);
    channel.port1.onmessage=({data})=>{clearTimeout(timer);channel.port1.close();resolve(data);};
    active.postMessage('version',[channel.port2]);
  });
  if(!tag||tag===CACHE_TAG)throw new Error('Use a new game version');
}
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    await checkTarget();
    const cache=await caches.open(CACHE_NAME);
    try{
      const keys=await olderKeys();
      const prior=keys.length?await caches.open(keys[0]):null;
      await pool(CORE_PRECACHE_URLS,url=>put(cache,url,null,prior));
      await keepDownloads(cache,keys);
    }catch(error){
      // The pool has drained. Incomplete releases must not be mistaken
      // for installed games by the next upgrade.
      await caches.delete(CACHE_NAME);
      throw error;
    }
    await self.skipWaiting();
  })());
});
// Keep one previous release for open matches. Release its storage when
// a single current document checks in. Leave future installs alone.
async function retire(currentId){
  const previous=await olderKeys();
  if(!previous.length)return;
  const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  if(tabs.some(tab=>tab.id!==currentId&&tab.url.startsWith(scope.href)))previous.shift();
  await Promise.all(previous.map(key=>caches.delete(key)));
}
self.addEventListener('activate',event=>{
  event.waitUntil(retire().then(()=>self.clients.claim()));
});

let downloading=null;
async function status(cache,download,report,repair=false) {
  // A registration can survive the loss of cached game files. Recover
  // only missing files on request, with the same checks as an install.
  const existing=new Set((await cache.keys()).map(r=>r.url));
  const missing=CORE_PRECACHE_URLS.filter(url=>!existing.has(new URL(url,scope).href));
  if(missing.length){
    if(!repair)return report({state:'incomplete'});
    await pool(missing,url=>put(cache,url));
    return status(cache,false,report);
  }
  const bank=await voiceBank(cache);
  const list=Object.keys(bank);
  const remaining=list.filter(id=>!existing.has(new URL(voiceUrl(id),scope).href));
  const total=list.length;
  let saved=total-remaining.length;
  if(download&&remaining.length){
    if(!downloading){
      downloading=pool(remaining,async id=>{
        try{await put(cache,voiceUrl(id),bank[id]);saved++;}
        catch{/* Misses are counted after the batch and can be retried. */}
        if(saved%14===0)report({state:'progress',saved,total});
      }).finally(()=>{downloading=null;});
    }
    await downloading;
    return status(cache,false,report);
  }
  report({state:'ready',saved,total});
}
self.addEventListener('message',event=>{
  if(event.data==='running:'+CACHE_TAG&&event.source?.id){
    event.waitUntil(retire(event.source.id));
    return;
  }
  if(event.data==='version'&&event.ports[0]){
    event.ports[0].postMessage(CACHE_TAG);
    return;
  }
  if(!['voice-status','keep-voices','repair-game'].includes(event.data)||!event.ports[0])return;
  const report=data=>event.ports[0].postMessage(data);
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache=>status(cache,event.data==='keep-voices',report,event.data==='repair-game'))
    .catch(()=>report({state:'unavailable'})));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(scope.href)||req.headers.has('range'))return;
  const url=new URL(req.url);
  const local=url.pathname.slice(scope.pathname.length);
  const navigate=['','index.html','oche_light.html'].includes(local);
  if(!navigate&&!/^(assets\/|src\/|vendor\/|manifest\.webmanifest$)/.test(local))return;
  event.respondWith((async()=>{
    const tag=url.searchParams.get('v');
    if(!navigate&&tag&&tag!==CACHE_TAG.slice(2)){
      // A page already at the board must not receive the next release's
      // code under its old URL. An old voice is usable only by its digest.
      if(!/^\d+$/.test(tag)||Number(tag)>Number(CACHE_TAG.slice(2)))return fetch(req);
      const cacheName=prefix+'v'+tag;
      const old=await caches.match(req,{cacheName});
      if(old)return old;
      const id=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local)?.[1];
      if(id){
        const bank=await caches.match(new URL('assets/voice-digests.json',scope),{cacheName});
        const expected=bank&&(await bank.json())[id];
        if(expected){
          const response=await fetch(req);
          const bytes=await verifiedBytes(response,expected);
          if(bytes)return buffered(response,bytes);
        }
      }
      return new Response('',{status:409});
    }
    const cache=await caches.open(CACHE_NAME);
    // An HTML document belongs to its matching modules and assets.
    const cached=await cache.match(navigate?'./'+(local||'index.html'):req);
    if(cached)return cached;
    try{
      const response=await fetch(req);
      if(response.ok&&!response.redirected&&url.searchParams.get('v')===CACHE_TAG.slice(2)){
        const voice=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local);
        if(voice||coreHashes[local]){
          const expected=voice?(await voiceBank(cache))[voice[1]]:coreHashes[local];
          if(!expected)return response;
          const bytes=await verifiedBytes(response,expected);
          if(!bytes)return new Response('',{status:502});
          try{await cache.put(req,buffered(response,bytes));}catch{/* playback still works when storage is full */}
          return buffered(response,bytes);
        }
        try{await cache.put(req,response.clone());}catch{/* quota reached */}
      }
      return response;
    }catch{
      return await cache.match(req,{ignoreSearch:true})||new Response('',{status:504});
    }
  })());
});
